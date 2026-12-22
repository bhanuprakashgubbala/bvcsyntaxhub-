import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { parseStudentRegisterNumber } from '@/lib/studentParser';
import { verifyPassword, hashPassword, needsPasswordUpgrade, isCollegeEmail } from '@/lib/authCrypto';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawIdentifier = (body.email || body.identifier || '').trim();
    const rawPassword = body.password;
    const requestedRole = (body.role || body.requestedRole || 'STUDENT').toUpperCase();

    if (!rawIdentifier || !rawPassword) {
      return NextResponse.json(
        { success: false, error: 'Email / Roll Number and password are required.' },
        { status: 400 }
      );
    }

    // 1. Strict College Email Domain Restriction
    if (rawIdentifier.includes('@') && !isCollegeEmail(rawIdentifier)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Access restricted. Please use your official college email ending with @bvcgroup.in.' 
        },
        { status: 403 }
      );
    }

    const lower = rawIdentifier.toLowerCase();
    const upper = rawIdentifier.toUpperCase();
    const cleanDigits = rawIdentifier.replace(/\D/g, '');
    const withDomain = rawIdentifier.includes('@') ? rawIdentifier : `${rawIdentifier}@bvcgroup.in`;
    const lowerWithDomain = withDomain.toLowerCase();
    const upperWithDomain = withDomain.toUpperCase();
    const rollPartUpper = rawIdentifier.split('@')[0].toUpperCase();
    const rollPartLower = rawIdentifier.split('@')[0].toLowerCase();

    // 2. Query Existing Registered User in Database (supports Register Number, Phone Number, Email, Employee ID)
    const candidates = Array.from(new Set([
      rawIdentifier,
      lower,
      upper,
      cleanDigits,
      withDomain,
      lowerWithDomain,
      upperWithDomain,
      rollPartUpper,
      rollPartLower
    ])).filter(Boolean);

    const user = await db.user.findFirst({
      where: {
        OR: [
          { email: { in: candidates } },
          { rollNumber: { in: candidates } },
          { studentId: { in: candidates } },
          { employeeId: { in: candidates } },
          { phone: { in: candidates } }
        ]
      },
      include: {
        section: true
      }
    });

    // 3. Reject Unregistered Accounts (Strict Zero Auto-Provisioning)
    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid credentials or unregistered account. Accounts are created exclusively by the HOD or Administrator.' 
        },
        { status: 401 }
      );
    }

    // 4. Verify Credentials (supports Bcrypt, Salted SHA-256, and Legacy Passwords)
    const isPasswordCorrect = await verifyPassword(rawPassword, user.password);
    if (!isPasswordCorrect) {
      return NextResponse.json(
        { success: false, error: 'Incorrect password for this account.' },
        { status: 401 }
      );
    }

    // 4b. Block deactivated accounts
    let parsedWsForStatus = {};
    if (user.workspaceData) {
      try { parsedWsForStatus = JSON.parse(user.workspaceData); } catch {}
    }
    if (user.accountStatus === 'INACTIVE' || parsedWsForStatus.accountStatus === 'INACTIVE') {
      return NextResponse.json(
        { success: false, error: 'This account has been deactivated. Please contact the HOD.' },
        { status: 403 }
      );
    }

    // 5. Enforce Strict Server-Side Role Separation
    if (requestedRole === 'STUDENT' && user.role !== 'STUDENT') {
      return NextResponse.json(
        { 
          success: false, 
          error: `Access Denied: This account is registered as ${user.role}. Please select the ${user.role} Login tab.` 
        },
        { status: 403 }
      );
    }

    if (requestedRole === 'FACULTY' && user.role !== 'FACULTY') {
      return NextResponse.json(
        { 
          success: false, 
          error: `Access Denied: This account is registered as ${user.role}. Please select the ${user.role} Login tab.` 
        },
        { status: 403 }
      );
    }

    if (requestedRole === 'HOD' && user.role !== 'HOD' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Access Denied: HOD Administrative privileges required.' 
        },
        { status: 403 }
      );
    }

    // 6. In-Flight Password Hash Upgrade to Bcrypt (12 rounds)
    if (needsPasswordUpgrade(user.password)) {
      try {
        const upgradedHash = await hashPassword(rawPassword);
        await db.user.update({
          where: { id: user.id },
          data: { password: upgradedHash }
        });
      } catch (e) {
        console.warn('Asynchronous password upgrade notice:', e.message);
      }
    }

    // 7. Check Mandatory First-Login Password Change
    // Required if account is flagged or still using default institutional initial password
    let hasMustChangeFlag = false;
    if (user.workspaceData) {
      try {
        const parsedWs = JSON.parse(user.workspaceData);
        if (parsedWs && parsedWs.mustChangePassword === true) {
          hasMustChangeFlag = true;
        }
      } catch {}
    }

    const isDefaultInitialPassword = 
      rawPassword === 'student123' || 
      rawPassword === 'faculty123' || 
      rawPassword === 'hod123';

    const requirePasswordChange = Boolean(user.mustChangePassword || hasMustChangeFlag || isDefaultInitialPassword);

    // 8. Record Audit Log for Security Tracing
    db.auditLog.create({
      data: {
        userId: user.id,
        role: user.role,
        action: 'LOGIN_SUCCESS',
        details: `User authenticated via ${user.role} login console`
      }
    }).catch(() => {});

    // Parse academic details for students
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
      requirePasswordChange,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        rollNumber: user.rollNumber,
        employeeId: user.employeeId,
        studentId: user.studentId,
        phone: user.phone,
        department: user.department || 'Computer Science and Engineering',
        college: user.college || 'BVCEC',
        organization: user.organization || 'Bonam Venkatachalam Engineering College',
        sectionId: user.sectionId,
        sectionName: user.section?.name || 'Unassigned',
        batchYear: user.batchYear,
        totalPoints: user.totalPoints || 0,
        sessionVersion: user.sessionVersion || 1,
        academicDetails
      }
    });

  } catch (error) {
    const correlationId = `auth-${Date.now().toString(36)}`;
    const msg = String(error?.message || '');
    const safeCode = error?.code || (
      msg.includes('DATABASE CONFIGURATION ERROR')
        ? 'DB_CONFIG_ERROR'
        : (error?.name || 'UNKNOWN_ERROR')
    );

    let reasonCategory = 'OTHER_INIT_ERROR';
    if (msg.includes('DATABASE CONFIGURATION ERROR')) {
      reasonCategory = 'DB_CONFIG_ERROR';
    } else if (/could not locate the Query Engine|Query engine library.*could not be found|query_engine/i.test(msg)) {
      reasonCategory = 'MISSING_QUERY_ENGINE';
    } else if (/libssl|openssl/i.test(msg)) {
      reasonCategory = 'MISSING_OPENSSL';
    } else if (/P1000|Authentication failed/i.test(msg) || error?.errorCode === 'P1000') {
      reasonCategory = 'AUTH_FAILED_P1000';
    } else if (/P1001|Can't reach database server/i.test(msg) || error?.errorCode === 'P1001') {
      reasonCategory = 'UNREACHABLE_P1001';
    } else if (/P1002|timed out/i.test(msg) || error?.errorCode === 'P1002') {
      reasonCategory = 'TIMEOUT_P1002';
    } else if (/error validating datasource|invalid port|invalid url|unable to parse/i.test(msg)) {
      reasonCategory = 'INVALID_URL_FORMAT';
    } else if (/ssl|certificate|tls/i.test(msg)) {
      reasonCategory = 'SSL_ERROR';
    } else if (/pgbouncer|prepared statement/i.test(msg)) {
      reasonCategory = 'PGBOUNCER_ERROR';
    } else if (/too many connections|connection pool|P2024/i.test(msg)) {
      reasonCategory = 'CONNECTION_LIMIT';
    }

    console.error(`[LOGIN ERROR ${correlationId}] code=${safeCode} category=${reasonCategory}`);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal authentication server error.',
        correlationId,
        diagnosticCode: safeCode,
        reasonCategory
      },
      { status: 500 }
    );
  }
}
