import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, isCollegeEmail } from '@/lib/authCrypto';
import { 
  generateSecureTemporaryPassword, 
  resolveOrCreateDepartmentAndSection,
  formatBranchCode,
  formatAcademicYearRoman,
  formatSectionLetter
} from '@/lib/academicStructure';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').trim();
    const branch = (searchParams.get('branch') || '').trim();
    const academicYear = (searchParams.get('academicYear') || '').trim();
    const sectionId = (searchParams.get('sectionId') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '50', 10)));

    // Construct search filter
    const where = {
      role: 'STUDENT',
      ...(sectionId ? { sectionId } : {}),
      ...(branch && branch !== 'ALL' ? {
        OR: [
          { department: { contains: branch, mode: 'insensitive' } },
          { section: { name: { contains: branch, mode: 'insensitive' } } }
        ]
      } : {}),
      ...(academicYear && academicYear !== 'ALL' ? {
        OR: [
          { batchYear: { contains: academicYear, mode: 'insensitive' } },
          { section: { name: { startsWith: academicYear } } }
        ]
      } : {}),
      ...(search ? {
        OR: [
          { rollNumber: { contains: search, mode: 'insensitive' } },
          { studentId: { contains: search, mode: 'insensitive' } },
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      } : {})
    };

    const total = await db.user.count({ where });

    const rawStudents = await db.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        rollNumber: true,
        studentId: true,
        department: true,
        batchYear: true,
        phone: true,
        sectionId: true,
        createdAt: true,
        workspaceData: true,
        section: {
          select: { id: true, name: true, academicYear: true, semester: true }
        },
        _count: {
          select: { observations: true, submissions: true }
        }
      },
      orderBy: { rollNumber: 'asc' },
      skip: (page - 1) * limit,
      take: limit
    });

    const students = rawStudents.map(st => {
      let ws = {};
      try {
        if (st.workspaceData) ws = JSON.parse(st.workspaceData);
      } catch {}

      const mustChangePassword = ws.mustChangePassword === true;
      let passwordStatus = ws.passwordStatus;
      if (!passwordStatus) {
        passwordStatus = mustChangePassword ? 'INITIAL_PENDING' : 'PASSWORD_CHANGED';
      }

      return {
        id: st.id,
        fullName: st.fullName,
        email: st.email,
        rollNumber: st.rollNumber || st.studentId || 'N/A',
        department: st.department || 'Computer Science & Engineering',
        batchYear: st.batchYear || '2025-2026',
        phone: st.phone || '',
        sectionId: st.sectionId,
        sectionName: st.section?.name || 'Unassigned',
        semester: st.section?.semester || 'IV Semester (2-2)',
        passwordStatus,
        mustChangePassword,
        passwordChangedAt: ws.passwordChangedAt || null,
        passwordResetAt: ws.passwordResetAt || null,
        accountStatus: ws.accountStatus || 'ACTIVE',
        observationsCount: st._count?.observations || 0,
        submissionsCount: st._count?.submissions || 0,
        createdAt: st.createdAt
      };
    });

    return NextResponse.json({
      success: true,
      students,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      fullName, 
      email, 
      rollNumber, 
      registerNumber,
      branch = 'CSE', 
      academicYear = 'First Year', 
      section = 'A', 
      sectionId,
      password,
      phone 
    } = body;

    const rawRoll = (registerNumber || rollNumber || '').trim().toUpperCase();
    const rawName = (fullName || '').trim();
    const rawEmail = (email || (rawRoll ? `${rawRoll.toLowerCase()}@bvcgroup.in` : '')).trim().toLowerCase();

    if (!rawName || !rawRoll) {
      return NextResponse.json(
        { success: false, error: 'Student Full Name and Register Number are required.' },
        { status: 400 }
      );
    }

    if (!isCollegeEmail(rawEmail)) {
      return NextResponse.json(
        { success: false, error: `Invalid college email '${rawEmail}'. Must end with @bvcgroup.in.` },
        { status: 400 }
      );
    }

    // Check duplicate
    const existingEmail = await db.user.findUnique({ where: { email: rawEmail } });
    if (existingEmail) {
      return NextResponse.json({ success: false, error: `Student with email '${rawEmail}' already exists.` }, { status: 409 });
    }

    const existingRoll = await db.user.findFirst({
      where: {
        OR: [
          { rollNumber: rawRoll },
          { studentId: rawRoll }
        ]
      }
    });
    if (existingRoll) {
      return NextResponse.json({ success: false, error: `Student with register number '${rawRoll}' already exists.` }, { status: 409 });
    }

    // Resolve or dynamically create department & section
    let targetSectionId = sectionId;
    let targetSectionName = '';

    if (targetSectionId) {
      const sec = await db.section.findUnique({ where: { id: targetSectionId } });
      if (sec) targetSectionName = sec.name;
    }

    if (!targetSectionId) {
      const resolved = await resolveOrCreateDepartmentAndSection(db, {
        branch,
        academicYear,
        section
      });
      targetSectionId = resolved.section.id;
      targetSectionName = resolved.dynamicSectionName;
    }

    // Generate secure initial temporary password if none provided
    const rawTempPassword = password && password.trim().length >= 4 
      ? password.trim() 
      : generateSecureTemporaryPassword();

    const hashedPassword = hashPassword(rawTempPassword);

    const workspaceData = JSON.stringify({
      mustChangePassword: true,
      passwordStatus: 'INITIAL_PENDING',
      initialPassword: rawTempPassword,
      accountStatus: 'ACTIVE',
      createdAt: new Date().toISOString()
    });

    const student = await db.user.create({
      data: {
        fullName: rawName,
        email: rawEmail,
        password: hashedPassword,
        rollNumber: rawRoll,
        studentId: rawRoll,
        role: 'STUDENT',
        sectionId: targetSectionId,
        department: branch ? `${formatBranchCode(branch)} Department` : 'Computer Science & Engineering',
        batchYear: academicYear,
        phone: phone ? String(phone).trim() : null,
        college: 'BVCEC',
        organization: 'Bonam Venkatachalam Engineering College',
        workspaceData
      },
      include: { section: true }
    });

    // Audit log
    await db.auditLog.create({
      data: {
        userId: student.id,
        role: 'HOD',
        action: 'STUDENT_ENROLLED',
        details: `HOD enrolled student ${student.fullName} (${student.rollNumber}) in section ${targetSectionName || student.section?.name}`
      }
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      student,
      temporaryPassword: rawTempPassword,
      message: `Student ${student.fullName} enrolled in ${targetSectionName || student.section?.name} successfully!`
    });
  } catch (error) {
    console.error('Error creating student:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, action, fullName, email, rollNumber, department, sectionId, phone } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Student ID is required.' }, { status: 400 });
    }

    const student = await db.user.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found.' }, { status: 404 });
    }

    let ws = {};
    try {
      if (student.workspaceData) ws = JSON.parse(student.workspaceData);
    } catch {}

    // Action 1: Password Reset by HOD
    if (action === 'RESET_PASSWORD') {
      const newTempPassword = generateSecureTemporaryPassword();
      const hashedPassword = hashPassword(newTempPassword);

      ws.mustChangePassword = true;
      ws.passwordStatus = 'RESET_REQUIRED';
      ws.passwordResetAt = new Date().toISOString();
      ws.initialPassword = newTempPassword;

      await db.user.update({
        where: { id },
        data: {
          password: hashedPassword,
          workspaceData: JSON.stringify(ws)
        }
      });

      await db.auditLog.create({
        data: {
          userId: id,
          role: 'HOD',
          action: 'PASSWORD_RESET',
          details: `HOD reset password for student ${student.fullName} (${student.rollNumber || student.email})`
        }
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        temporaryPassword: newTempPassword,
        message: `Password reset successfully for ${student.fullName}. Temporary password generated.`
      });
    }

    // Action 2: Toggle Account Active / Inactive
    if (action === 'TOGGLE_STATUS') {
      const currentStatus = ws.accountStatus || 'ACTIVE';
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      ws.accountStatus = newStatus;

      await db.user.update({
        where: { id },
        data: {
          workspaceData: JSON.stringify(ws)
        }
      });

      return NextResponse.json({
        success: true,
        accountStatus: newStatus,
        message: `Student account set to ${newStatus}.`
      });
    }

    // Action 3: Edit Student Details
    const updateData = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (rollNumber) {
      updateData.rollNumber = rollNumber.trim().toUpperCase();
      updateData.studentId = rollNumber.trim().toUpperCase();
    }
    if (email) updateData.email = email.trim().toLowerCase();
    if (department) updateData.department = department.trim();
    if (sectionId) updateData.sectionId = sectionId;
    if (phone !== undefined) updateData.phone = phone ? String(phone).trim() : null;

    const updated = await db.user.update({
      where: { id },
      data: updateData,
      include: { section: true }
    });

    return NextResponse.json({
      success: true,
      student: updated,
      message: `Student ${updated.fullName} updated successfully.`
    });
  } catch (error) {
    console.error('Error updating student:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Student ID is required.' }, { status: 400 });
    }

    const student = await db.user.findUnique({ where: { id } });
    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found.' }, { status: 404 });
    }

    // Clean up observation records and delete user
    await db.digitalObservation.deleteMany({ where: { studentId: id } });
    await db.submission.deleteMany({ where: { userId: id } });
    await db.user.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        role: 'HOD',
        action: 'STUDENT_DELETED',
        details: `Deleted student account: ${student.fullName} (${student.rollNumber || student.email})`
      }
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: `Student ${student.fullName} removed from database.`
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
