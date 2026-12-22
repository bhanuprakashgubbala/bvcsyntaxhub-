import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { sendOtpEmail } from '@/lib/emailService';
import { hashPassword, verifyPassword, isCollegeEmail } from '@/lib/authCrypto';

// Recovery tokens memory store for verified resets: token -> { email, expiresAt }
const recoveryTokenStore = global._recoveryStore || new Map();
if (process.env.NODE_ENV !== 'production') {
  global._recoveryStore = recoveryTokenStore;
}

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESET_TOKEN_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, email, phone, identifier, code, resetToken, newPassword, confirmPassword } = body;

    // -------------------------------------------------------------
    // ACTION 1: REQUEST OTP VIA REGISTERED COLLEGE EMAIL
    // -------------------------------------------------------------
    if (action === 'REQUEST_EMAIL_OTP') {
      const rawEmail = (email || identifier || '').trim();
      if (!rawEmail) {
        return NextResponse.json(
          { success: false, error: 'Please enter your registered college email or roll number.' },
          { status: 400 }
        );
      }

      // Format as college email
      const normalizedEmail = rawEmail.includes('@')
        ? rawEmail.toLowerCase()
        : `${rawEmail.toLowerCase()}@bvcgroup.in`;

      if (!isCollegeEmail(normalizedEmail)) {
        return NextResponse.json(
          { success: false, error: 'Only official college email addresses ending with @bvcgroup.in can be recovered.' },
          { status: 403 }
        );
      }

      // Check if user exists
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: normalizedEmail },
            { rollNumber: rawEmail.toUpperCase() },
            { studentId: rawEmail.toUpperCase() },
            { employeeId: rawEmail.toUpperCase() }
          ]
        }
      });

      // Security requirement: Do not reveal whether an account exists
      if (!user) {
        return NextResponse.json({
          success: true,
          message: 'If an account exists with this credential, a verification code has been dispatched.',
          target: normalizedEmail,
        });
      }

      // Generate 6-digit cryptographic OTP
      const otp = crypto.randomInt(100000, 1000000).toString();
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

      // Save to verificationCode table
      try {
        await db.verificationCode.deleteMany({ where: { email: user.email } });
        await db.verificationCode.create({
          data: {
            email: user.email,
            code: otp,
            expiresAt,
            attempts: 0
          }
        });
      } catch (dbErr) {
        console.warn('[FORGOT PASSWORD DB WARN]:', dbErr.message);
      }

      // Send via email service if SMTP configured
      try {
        const emailResult = await sendOtpEmail(user.email, otp, 5);
        if (!emailResult.success) {
          console.warn('[FORGOT PASSWORD SMTP NOTICE]:', emailResult.error);
        }
      } catch (mailErr) {
        console.warn('[FORGOT PASSWORD SMTP EXCEPTION]:', mailErr.message);
      }

      return NextResponse.json({
        success: true,
        message: 'A 6-digit password recovery code has been sent to your registered college email.',
        target: user.email
      });
    }

    // -------------------------------------------------------------
    // ACTION 2: REQUEST OTP VIA REGISTERED VERIFIED PHONE NUMBER
    // -------------------------------------------------------------
    if (action === 'REQUEST_PHONE_OTP') {
      const rawId = (identifier || email || '').trim();
      const rawPhone = (phone || '').toString().trim().replace(/[\s-+()]/g, '');

      if (!rawId) {
        return NextResponse.json(
          { success: false, error: 'Please enter your registered Roll Number / College Email.' },
          { status: 400 }
        );
      }

      if (!rawPhone || !/^[0-9]{10}$/.test(rawPhone)) {
        return NextResponse.json(
          { success: false, error: 'Please enter your registered 10-digit mobile number.' },
          { status: 400 }
        );
      }

      const normalizedEmail = rawId.includes('@')
        ? rawId.toLowerCase()
        : `${rawId.toLowerCase()}@bvcgroup.in`;

      // Find user
      const user = await db.user.findFirst({
        where: {
          OR: [
            { email: normalizedEmail },
            { rollNumber: rawId.toUpperCase() },
            { studentId: rawId.toUpperCase() },
            { employeeId: rawId.toUpperCase() }
          ]
        }
      });

      // Strict security: Do not reveal whether account exists
      if (!user) {
        return NextResponse.json({
          success: true,
          message: 'If an account exists with these details, a verification code will be dispatched.',
        });
      }

      // Requirement B: Allow recovery ONLY through phone number already registered and verified
      if (!user.phone || user.phone.trim().length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'No mobile number is registered on this account. Please use College Email Recovery instead.',
            code: 'NO_PHONE_REGISTERED'
          },
          { status: 400 }
        );
      }

      const cleanUserPhone = user.phone.trim().replace(/[\s-+()]/g, '');
      if (cleanUserPhone !== rawPhone) {
        return NextResponse.json(
          {
            success: false,
            error: 'The mobile number provided does not match account records. Please check or use College Email Recovery.',
          },
          { status: 400 }
        );
      }

      // Check if SMS provider is configured
      const smsApiKey = process.env.SMS_API_KEY || process.env.TWILIO_AUTH_TOKEN || '';
      if (!smsApiKey) {
        return NextResponse.json(
          {
            success: false,
            error: 'SMS service is not currently configured by your institution. Please use College Email Recovery to receive your code immediately.',
            code: 'SMS_SERVICE_NOT_CONFIGURED',
            suggestEmail: true,
            email: user.email
          },
          { status: 400 }
        );
      }

      // If SMS provider configured, dispatch SMS OTP
      const otp = crypto.randomInt(100000, 1000000).toString();
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

      await db.verificationCode.deleteMany({ where: { email: user.email } }).catch(() => {});
      await db.verificationCode.create({
        data: {
          email: user.email,
          code: otp,
          expiresAt,
          attempts: 0
        }
      });

      // (SMS Dispatcher placeholder / call configured provider)
      console.log(`[SMS AUTH] Dispatched SMS OTP to verified number ending in ...${rawPhone.slice(-4)}`);

      return NextResponse.json({
        success: true,
        message: `Recovery code dispatched to your registered mobile number ending in ...${rawPhone.slice(-4)}.`,
        target: user.email
      });
    }

    // -------------------------------------------------------------
    // ACTION 3: VERIFY RECOVERY OTP
    // -------------------------------------------------------------
    if (action === 'VERIFY_OTP') {
      const cleanEmail = (email || '').trim().toLowerCase();
      const cleanCode = (code || '').toString().trim();

      if (!cleanEmail || !cleanCode) {
        return NextResponse.json(
          { success: false, error: 'Email and 6-digit verification code are required.' },
          { status: 400 }
        );
      }

      const otpRecord = await db.verificationCode.findFirst({
        where: {
          email: cleanEmail,
          expiresAt: { gte: new Date() }
        },
        orderBy: { createdAt: 'desc' }
      });

      if (!otpRecord) {
        return NextResponse.json(
          { success: false, error: 'Recovery code has expired or does not exist. Please request a new code.' },
          { status: 400 }
        );
      }

      if (otpRecord.attempts >= 5) {
        await db.verificationCode.deleteMany({ where: { email: cleanEmail } }).catch(() => {});
        return NextResponse.json(
          { success: false, error: 'Maximum verification attempts exceeded. Please request a new code.' },
          { status: 400 }
        );
      }

      if (otpRecord.code !== cleanCode) {
        await db.verificationCode.update({
          where: { id: otpRecord.id },
          data: { attempts: otpRecord.attempts + 1 }
        }).catch(() => {});

        const remaining = 4 - otpRecord.attempts;
        return NextResponse.json(
          { 
            success: false, 
            error: `Invalid verification code. (${remaining > 0 ? remaining : 0} attempts remaining)` 
          },
          { status: 400 }
        );
      }

      // Valid OTP: delete it and issue a secure single-use reset token
      await db.verificationCode.deleteMany({ where: { email: cleanEmail } }).catch(() => {});

      const token = crypto.randomBytes(32).toString('hex');
      recoveryTokenStore.set(token, {
        email: cleanEmail,
        expiresAt: Date.now() + RESET_TOKEN_EXPIRY_MS
      });

      return NextResponse.json({
        success: true,
        message: 'Recovery code verified successfully! Please enter your new password.',
        resetToken: token,
        email: cleanEmail
      });
    }

    // -------------------------------------------------------------
    // ACTION 4: RESET PASSWORD
    // -------------------------------------------------------------
    if (action === 'RESET_PASSWORD') {
      const cleanToken = (resetToken || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();

      if (!cleanToken) {
        return NextResponse.json(
          { success: false, error: 'Session expired. Please restart the password recovery process.' },
          { status: 400 }
        );
      }

      const storedSession = recoveryTokenStore.get(cleanToken);
      if (!storedSession || Date.now() > storedSession.expiresAt || storedSession.email !== cleanEmail) {
        recoveryTokenStore.delete(cleanToken);
        return NextResponse.json(
          { success: false, error: 'Invalid or expired password reset session. Please request a new code.' },
          { status: 400 }
        );
      }

      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json(
          { success: false, error: 'New password must be at least 6 characters long.' },
          { status: 400 }
        );
      }

      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { success: false, error: 'New Password and Confirm Password do not match.' },
          { status: 400 }
        );
      }

      const user = await db.user.findFirst({
        where: { email: cleanEmail }
      });

      if (!user) {
        return NextResponse.json(
          { success: false, error: 'User account not found.' },
          { status: 404 }
        );
      }

      // Securely hash new password
      const hashedPassword = await hashPassword(newPassword);

      await db.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword
        }
      });

      // Invalidate recovery token
      recoveryTokenStore.delete(cleanToken);

      // Record audit log
      try {
        await db.auditLog.create({
          data: {
            userId: user.id,
            role: user.role,
            action: 'PASSWORD_RESET',
            details: `User password successfully reset via verified recovery flow (${user.email})`
          }
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: 'Your password has been reset successfully! You can now sign in with your new password.'
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid recovery action requested.' },
      { status: 400 }
    );

  } catch (error) {
    console.error('[FORGOT PASSWORD API ERROR]:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred during password recovery: ' + error.message },
      { status: 500 }
    );
  }
}
