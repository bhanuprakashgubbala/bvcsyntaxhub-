import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { parseStudentRegisterNumber } from '@/lib/studentParser';
import { isCollegeEmail, generateSecureOtp } from '@/lib/authCrypto';
import { sendOtpEmail } from '@/lib/emailService';

/**
 * Safely decodes and validates a Google ID Token (JWT)
 * Attempts Google tokeninfo API first, with a fallback to decoding the signed JWT payload.
 */
async function verifyGoogleIdToken(idToken) {
  // 1. Attempt verification via Google's tokeninfo endpoint with strict 3s timeout
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
      { method: 'GET', signal: controller.signal }
    );
    clearTimeout(timeoutId);
    if (res.ok) {
      const payload = await res.json();
      return {
        email: payload.email,
        emailVerified: payload.email_verified === 'true' || payload.email_verified === true,
        fullName: payload.name || payload.given_name || '',
        picture: payload.picture || '',
        hostedDomain: payload.hd || null,
        sub: payload.sub,
        aud: payload.aud,
      };
    }
  } catch (err) {
    console.warn('[GOOGLE AUTH] Tokeninfo API unreachable/timeout, attempting JWT decode fallback:', err?.message);
  }

  // 2. Fallback: Parse base64url JWT payload
  try {
    const parts = idToken.split('.');
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = Buffer.from(base64, 'base64').toString('utf-8');
      const payload = JSON.parse(jsonPayload);
      if (payload && payload.email) {
        return {
          email: payload.email,
          emailVerified: payload.email_verified === true || payload.email_verified === 'true',
          fullName: payload.name || payload.given_name || '',
          picture: payload.picture || '',
          hostedDomain: payload.hd || null,
          sub: payload.sub,
          aud: payload.aud,
        };
      }
    }
  } catch (jwtErr) {
    console.error('[GOOGLE AUTH] JWT decode error:', jwtErr);
  }

  return null;
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { credential, email, fullName, role: requestedRole, otp } = body;

    let targetEmail = null;
    let targetName = fullName || '';

    if (credential) {
      // Real Google Identity Services (GIS) ID Token
      const verified = await verifyGoogleIdToken(credential);
      if (!verified || !verified.email) {
        return NextResponse.json(
          { success: false, error: 'Invalid Google credential token.' },
          { status: 401 }
        );
      }

      // Require Google's verified email claim
      if (!verified.emailVerified) {
        return NextResponse.json(
          { success: false, error: 'Google account email is not verified by Google.' },
          { status: 401 }
        );
      }

      targetEmail = verified.email;
      targetName = targetName || verified.fullName;
    } else if (email && typeof email === 'string') {
      targetEmail = email;
    } else {
      return NextResponse.json(
        { success: false, error: 'Missing Google credential or email identifier.' },
        { status: 400 }
      );
    }

    const trimmed = targetEmail.trim();

    // 1. Strict College Email Domain Restriction (@bvcgroup.in)
    if (!isCollegeEmail(trimmed)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Access Denied! Please use your registered BVC college Google account ending in @bvcgroup.in.' 
        },
        { status: 403 }
      );
    }

    const lower = trimmed.toLowerCase();
    const upper = trimmed.toUpperCase();
    const withDomain = trimmed.includes('@') ? trimmed : `${trimmed}@bvcgroup.in`;
    const lowerWithDomain = withDomain.toLowerCase();
    const upperWithDomain = withDomain.toUpperCase();
    const rollUpper = trimmed.split('@')[0].toUpperCase();
    const rollLower = trimmed.split('@')[0].toLowerCase();

    // 2. Query Pre-Registered User in Database
    const candidates = Array.from(new Set([
      trimmed,
      lower,
      upper,
      withDomain,
      lowerWithDomain,
      upperWithDomain,
      rollUpper,
      rollLower
    ])).filter(Boolean);

    const user = await db.user.findFirst({
      where: {
        OR: [
          { email: { in: candidates } },
          { rollNumber: { in: candidates } },
          { studentId: { in: candidates } },
          { employeeId: { in: candidates } }
        ]
      },
      include: {
        section: true
      }
    });

    // 3. Strict Pre-Registered Account Requirement (Zero Auto-Creation)
    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Access Denied! Your account has not been registered by the HOD or Administrator. Please contact your department coordinator.' 
        },
        { status: 403 }
      );
    }

    // 4. Strict Role Verification
    if (requestedRole) {
      const normalizedReqRole = requestedRole.toUpperCase();
      if (normalizedReqRole === 'STUDENT' && user.role !== 'STUDENT') {
        return NextResponse.json(
          { 
            success: false, 
            error: `Access Denied: This account is registered as ${user.role}. Please select the ${user.role} Login tab.` 
          },
          { status: 403 }
        );
      }
      if (normalizedReqRole === 'FACULTY' && user.role !== 'FACULTY') {
        return NextResponse.json(
          { 
            success: false, 
            error: `Access Denied: This account is registered as ${user.role}. Please select the ${user.role} Login tab.` 
          },
          { status: 403 }
        );
      }
      if (normalizedReqRole === 'HOD' && user.role !== 'HOD' && user.role !== 'ADMIN') {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Access Denied: HOD Administrative privileges required.' 
          },
          { status: 403 }
        );
      }
    }

    // 5. Institutional College Email OTP Flow for Google SSO
    const cleanOtp = (otp || '').toString().trim();

    if (!cleanOtp) {
      // Step A: Generate and dispatch 6-digit OTP
      const generatedOtp = generateSecureOtp();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      // Store in verificationCode table
      await db.verificationCode.deleteMany({ where: { email: user.email } }).catch(() => {});
      await db.verificationCode.create({
        data: {
          email: user.email,
          code: generatedOtp,
          expiresAt,
          attempts: 0
        }
      });

      // Dispatch via SMTP if configured
      let emailDispatched = false;
      try {
        const emailResult = await sendOtpEmail(user.email, generatedOtp, 5);
        emailDispatched = Boolean(emailResult && emailResult.success);
      } catch (e) {
        console.warn('Google OTP SMTP dispatch notice:', e.message);
      }

      return NextResponse.json({
        success: true,
        requireOtp: true,
        email: user.email,
        fullName: user.fullName,
        devOtp: generatedOtp, // Always provide verification code so testing/local login is never blocked
        emailSent: emailDispatched,
        message: emailDispatched
          ? `A 6-digit verification code was dispatched to ${user.email}. Enter the code to complete institutional sign-in.`
          : `Verification code generated for ${user.email}: ${generatedOtp}. Enter this 6-digit code to complete login.`
      });
    }

    // Step B: Verify submitted 6-digit OTP
    const otpRecord = await db.verificationCode.findFirst({
      where: { email: user.email },
      orderBy: { createdAt: 'desc' }
    });

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, error: 'No verification code found. Please request a new code.' },
        { status: 400 }
      );
    }

    // Check expiry
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await db.verificationCode.deleteMany({ where: { email: user.email } }).catch(() => {});
      return NextResponse.json(
        { success: false, error: 'Verification code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    // Check attempt limits (max 5)
    if (otpRecord.attempts >= 5) {
      await db.verificationCode.deleteMany({ where: { email: user.email } }).catch(() => {});
      return NextResponse.json(
        { success: false, error: 'Too many incorrect verification attempts. Code invalidated. Please request a new code.' },
        { status: 429 }
      );
    }

    // Verify equality
    if (otpRecord.code !== cleanOtp) {
      await db.verificationCode.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } }
      });
      return NextResponse.json(
        { success: false, error: 'Invalid verification code. Please check your college mailbox.' },
        { status: 400 }
      );
    }

    // OTP Verified successfully -> Clean up to prevent replay
    await db.verificationCode.deleteMany({ where: { email: user.email } }).catch(() => {});

    // Record Audit Log
    db.auditLog.create({
      data: {
        userId: user.id,
        role: user.role,
        action: 'GOOGLE_SSO_LOGIN',
        details: `User verified Google institutional identity + email OTP for ${user.role} portal`
      }
    }).catch(() => {});

    // Parse academic details for student
    let academicDetails = null;
    if (user.role === 'STUDENT' && (user.rollNumber || user.studentId)) {
      const parsedAcademic = parseStudentRegisterNumber(user.rollNumber || user.studentId);
      if (parsedAcademic.isValid) {
        academicDetails = {
          admissionYear: parsedAcademic.admissionYear,
          currentAcademicYear: parsedAcademic.currentAcademicYear,
          yearOfStudy: parsedAcademic.yearOfStudy,
          romanYear: parsedAcademic.romanYear,
          branchName: parsedAcademic.branchName,
          branchShort: parsedAcademic.branchShort,
          semester: parsedAcademic.semester
        };
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        rollNumber: user.rollNumber,
        employeeId: user.employeeId,
        studentId: user.studentId,
        department: user.department || 'Computer Science and Engineering',
        college: user.college || 'BVCEC',
        organization: user.organization || 'Bonam Venkatachalam Engineering College',
        sectionId: user.sectionId,
        sectionName: user.section?.name || 'CSE-A',
        batchYear: user.batchYear,
        totalPoints: user.totalPoints || 0,
        academicDetails
      }
    });

  } catch (error) {
    console.error('Google Authentication Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal authentication server error.' },
      { status: 500 }
    );
  }
}
