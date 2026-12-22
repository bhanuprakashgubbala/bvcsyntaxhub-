import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/authCrypto';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userId, email, currentPassword, newPassword, confirmPassword } = body;

    if (!userId && !email) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: User identification required.' },
        { status: 401 }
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

    // Find user
    const user = await db.user.findFirst({
      where: userId ? { id: userId } : { email: email.toLowerCase() }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User account not found.' },
        { status: 404 }
      );
    }

    // Check if account is a Google-only or OTP-created account without custom password
    const isGoogleOnly = 
      user.password.startsWith('g_oauth_') || 
      user.password.startsWith('verified_otp_');

    if (isGoogleOnly) {
      // Secure "Set Password" flow: Google accounts do not have a prior manual password
      // User can directly set their permanent password
    } else {
      // Standard account: must verify current password
      if (!currentPassword) {
        return NextResponse.json(
          { success: false, error: 'Please enter your current password.' },
          { status: 400 }
        );
      }

      const isCurrentCorrect = await verifyPassword(currentPassword, user.password);
      if (!isCurrentCorrect) {
        return NextResponse.json(
          { success: false, error: 'Current password is incorrect. Please verify and try again.' },
          { status: 401 }
        );
      }

      if (currentPassword === newPassword) {
        return NextResponse.json(
          { success: false, error: 'New password cannot be the same as your current password.' },
          { status: 400 }
        );
      }
    }

    // Securely hash the new password
    const hashedPassword = await hashPassword(newPassword);

    // Update workspaceData with password status and timestamp
    let ws = {};
    if (user.workspaceData) {
      try {
        ws = JSON.parse(user.workspaceData) || {};
      } catch {}
    }
    ws.mustChangePassword = false;
    ws.passwordStatus = "PASSWORD_CHANGED";
    ws.passwordChangedAt = new Date().toISOString();
    const updatedWorkspace = JSON.stringify(ws);

    await db.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
        workspaceData: updatedWorkspace
      }
    });

    // Record audit log
    try {
      await db.auditLog.create({
        data: {
          userId: user.id,
          role: user.role,
          action: 'PASSWORD_CHANGE',
          details: `User changed password via Profile (${user.email})`
        }
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: isGoogleOnly 
        ? 'Permanent password created successfully! You can now log in using either Google SSO or your new password.'
        : 'Password updated successfully!'
    });

  } catch (error) {
    console.error('[CHANGE PASSWORD ERROR]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal error changing password: ' + error.message },
      { status: 500 }
    );
  }
}
