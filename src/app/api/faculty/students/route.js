import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { hashPassword, isCollegeEmail } from '@/lib/authCrypto';

export const dynamic = 'force-dynamic';

function generateTenDigitTempPassword() {
  let out = '';
  for (let i = 0; i < 10; i++) out += crypto.randomInt(0, 10).toString();
  return out;
}

function isTenDigitPin(pwd) {
  return /^\d{10}$/.test(String(pwd || ''));
}

async function getFacultyAuthorizedSections(facultyId) {
  const faculty = await db.user.findUnique({
    where: { id: facultyId },
    select: { id: true, role: true, accountStatus: true },
  });
  if (!faculty || faculty.role !== 'FACULTY') return { authorized: false, allocations: [], sectionIds: [] };
  if (faculty.accountStatus === 'INACTIVE') return { authorized: false, allocations: [], sectionIds: [] };

  const allocations = await db.facultyAllocation.findMany({
    where: { facultyId, isActive: true, section: { isActive: true } },
    include: {
      section: { include: { department: true } },
      lab: true,
      subject: true,
    },
  });

  const sectionIds = Array.from(new Set(allocations.map(a => a.sectionId)));
  return { authorized: true, allocations, sectionIds };
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const facultyId = (searchParams.get('facultyId') || '').trim();
    const sectionFilter = (searchParams.get('sectionId') || '').trim();

    if (!facultyId) {
      return NextResponse.json({ success: false, error: 'Faculty identity is required.' }, { status: 401 });
    }

    const { authorized, allocations, sectionIds } = await getFacultyAuthorizedSections(facultyId);
    if (!authorized) {
      return NextResponse.json({ success: false, error: 'Access denied. Valid active faculty account required.' }, { status: 403 });
    }

    if (sectionIds.length === 0) {
      return NextResponse.json({
        success: true,
        allocations: [],
        students: [],
        message: 'No active lab/section allocations found for your account.',
      });
    }

    const targetSectionIds = sectionFilter && sectionFilter !== 'ALL'
      ? sectionIds.filter(id => id === sectionFilter)
      : sectionIds;

    if (targetSectionIds.length === 0) {
      return NextResponse.json({ success: false, error: 'Access denied to the requested section.' }, { status: 403 });
    }

    const rawStudents = await db.user.findMany({
      where: {
        role: 'STUDENT',
        sectionId: { in: targetSectionIds },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        rollNumber: true,
        studentId: true,
        department: true,
        batchYear: true,
        sectionId: true,
        accountStatus: true,
        mustChangePassword: true,
        createdAt: true,
        section: {
          select: {
            id: true,
            name: true,
            academicYear: true,
            yearOfStudy: true,
            semester: true,
            department: { select: { code: true, name: true } },
          },
        },
      },
      orderBy: [{ rollNumber: 'asc' }, { fullName: 'asc' }],
    });

    const labBySection = new Map();
    for (const a of allocations) {
      const list = labBySection.get(a.sectionId) || [];
      const name = a.lab?.name || a.subject?.name;
      if (name && !list.includes(name)) list.push(name);
      labBySection.set(a.sectionId, list);
    }

    const students = rawStudents.map(st => ({
      id: st.id,
      fullName: st.fullName,
      email: st.email,
      rollNumber: st.rollNumber || st.studentId || 'N/A',
      department: st.section?.department?.code || st.department || 'N/A',
      academicYear: st.section?.academicYear || st.batchYear || 'N/A',
      yearOfStudy: st.section?.yearOfStudy || '',
      semester: st.section?.semester || 'N/A',
      sectionId: st.sectionId,
      sectionName: st.section?.name || 'N/A',
      labs: labBySection.get(st.sectionId) || [],
      accountStatus: st.accountStatus || 'ACTIVE',
      mustChangePassword: Boolean(st.mustChangePassword),
      createdAt: st.createdAt,
    }));

    return NextResponse.json({
      success: true,
      allocations: allocations.map(a => ({
        id: a.id,
        sectionId: a.sectionId,
        sectionName: a.section?.name || 'N/A',
        labName: a.lab?.name || a.subject?.name || 'Lab',
      })),
      students,
    });
  } catch (error) {
    console.error('Error fetching faculty assigned students:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { facultyId, studentId, action, fullName, email, newPassword } = body;

    if (!facultyId || !studentId) {
      return NextResponse.json({ success: false, error: 'Faculty ID and Student ID are required.' }, { status: 400 });
    }

    const { authorized, sectionIds } = await getFacultyAuthorizedSections(facultyId);
    if (!authorized) {
      return NextResponse.json({ success: false, error: 'Access denied. Valid active faculty account required.' }, { status: 403 });
    }

    const student = await db.user.findUnique({ where: { id: studentId } });
    if (!student || student.role !== 'STUDENT') {
      return NextResponse.json({ success: false, error: 'Student not found.' }, { status: 404 });
    }

    // Strict allocation guard: faculty can ONLY manage students in their own assigned sections
    if (!student.sectionId || !sectionIds.includes(student.sectionId)) {
      return NextResponse.json(
        { success: false, error: 'Access denied. This student is not assigned to your allocated lab/section.' },
        { status: 403 }
      );
    }

    let ws = {};
    try { ws = student.workspaceData ? JSON.parse(student.workspaceData) : {}; } catch {}

    // Action 1: Reset Student Password (assigned students only)
    if (action === 'RESET_PASSWORD') {
      const candidate = String(newPassword || '').trim();
      const tempPwd = candidate ? candidate : generateTenDigitTempPassword();
      if (!isTenDigitPin(tempPwd)) {
        return NextResponse.json({ success: false, error: 'Temporary password must be exactly 10 numeric digits.' }, { status: 400 });
      }
      const hashedPassword = await hashPassword(tempPwd);
      delete ws.initialPassword;
      ws.mustChangePassword = true;
      ws.passwordStatus = 'RESET_REQUIRED';
      ws.passwordResetAt = new Date().toISOString();

      await db.user.update({
        where: { id: student.id },
        data: {
          password: hashedPassword,
          mustChangePassword: true,
          sessionVersion: (student.sessionVersion || 1) + 1,
          workspaceData: JSON.stringify(ws),
        },
      });

      await db.auditLog.create({
        data: {
          userId: facultyId,
          role: 'FACULTY',
          action: 'STUDENT_PASSWORD_RESET_BY_FACULTY',
          details: `Faculty reset password for assigned student ${student.fullName} (${student.rollNumber || student.email}).`,
        },
      }).catch(() => null);

      return NextResponse.json({
        success: true,
        temporaryPassword: tempPwd,
        message: `Password reset for ${student.fullName}. Student must change it on next login.`,
      });
    }

    // Action 2: Edit restricted student profile fields (fullName & email only)
    const updateData = {};
    if (fullName && String(fullName).trim()) updateData.fullName = String(fullName).trim();
    if (email && String(email).trim()) {
      const nextEmail = String(email).trim().toLowerCase();
      if (!isCollegeEmail(nextEmail)) {
        return NextResponse.json({ success: false, error: 'College email must end with @bvcgroup.in.' }, { status: 400 });
      }
      const dup = await db.user.findFirst({ where: { email: nextEmail, NOT: { id: student.id } } });
      if (dup) {
        return NextResponse.json({ success: false, error: 'Another account already uses this email.' }, { status: 409 });
      }
      updateData.email = nextEmail;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: 'No permitted changes provided.' }, { status: 400 });
    }

    const updated = await db.user.update({
      where: { id: student.id },
      data: updateData,
      select: { id: true, fullName: true, email: true, rollNumber: true },
    });

    return NextResponse.json({
      success: true,
      student: updated,
      message: `Updated ${updated.fullName} successfully.`,
    });
  } catch (error) {
    console.error('Error updating assigned student:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  return NextResponse.json(
    { success: false, error: 'Forbidden: Only HOD can delete student records.' },
    { status: 403 }
  );
}
