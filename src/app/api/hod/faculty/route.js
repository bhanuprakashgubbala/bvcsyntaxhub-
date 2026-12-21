import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, isCollegeEmail } from '@/lib/authCrypto';
import { generateSecureTemporaryPassword, formatBranchCode } from '@/lib/academicStructure';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').trim();
    const department = (searchParams.get('department') || '').trim();
    const allocationStatus = (searchParams.get('allocationStatus') || '').trim().toUpperCase();

    const facultiesRaw = await db.user.findMany({
      where: {
        role: 'FACULTY',
        ...(department && department !== 'ALL' ? {
          department: { contains: department, mode: 'insensitive' }
        } : {}),
        ...(search ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { employeeId: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } }
          ]
        } : {})
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        phone: true,
        department: true,
        createdAt: true,
        workspaceData: true,
        allocations: {
          include: {
            subject: true,
            section: true
          }
        },
        createdTasks: {
          select: { id: true, title: true, sectionId: true, subjectId: true }
        }
      },
      orderBy: { fullName: 'asc' }
    });

    const faculties = facultiesRaw.map(f => {
      let ws = {};
      try {
        if (f.workspaceData) ws = JSON.parse(f.workspaceData);
      } catch {}

      const mustChangePassword = ws.mustChangePassword === true;
      let passwordStatus = ws.passwordStatus;
      if (!passwordStatus) {
        passwordStatus = mustChangePassword ? 'INITIAL_PENDING' : 'PASSWORD_CHANGED';
      }

      const assignedSections = Array.from(new Set(
        (f.allocations || []).map(a => a.section?.name).filter(Boolean)
      ));

      const isAllocated = assignedSections.length > 0;
      const statusLabel = isAllocated ? 'Allocated' : 'Unallocated';

      return {
        id: f.id,
        fullName: f.fullName,
        email: f.email,
        employeeId: f.employeeId || (f.phone ? `FAC-${f.phone.slice(-4)}` : 'N/A'),
        phone: f.phone || '',
        department: f.department || 'Computer Science & Engineering',
        designation: ws.designation || 'Assistant Professor',
        assignedSections,
        allocationStatus: statusLabel,
        allocations: f.allocations || [],
        tasksCount: f.createdTasks?.length || 0,
        passwordStatus,
        mustChangePassword,
        passwordChangedAt: ws.passwordChangedAt || null,
        passwordResetAt: ws.passwordResetAt || null,
        accountStatus: ws.accountStatus || 'ACTIVE',
        createdAt: f.createdAt
      };
    });

    // Post-filter by allocationStatus if specified
    const filtered = allocationStatus && allocationStatus !== 'ALL'
      ? faculties.filter(f => f.allocationStatus.toUpperCase() === allocationStatus)
      : faculties;

    return NextResponse.json({ success: true, faculties: filtered, total: filtered.length });
  } catch (error) {
    console.error('Error fetching faculty:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      fullName, 
      email, 
      phone, 
      employeeId, 
      department = 'CSE', 
      designation = 'Assistant Professor',
      password, 
      accountStatus = 'ACTIVE' 
    } = body;

    const rawName = (fullName || '').trim();
    const rawPhone = (phone || '').trim().replace(/\D/g, '');
    const rawEmpId = (employeeId || (rawPhone ? `FAC-${rawPhone.slice(-4)}` : `FAC-${Math.floor(100 + Math.random() * 900)}`)).trim().toUpperCase();
    
    // Auto derive or sanitize email
    const trimmedEmail = (email || (rawPhone ? `${rawPhone}@bvcgroup.in` : '')).trim().toLowerCase();
    const normalizedEmail = trimmedEmail.includes('@') ? trimmedEmail : `${trimmedEmail}@bvcgroup.in`;

    if (!rawName) {
      return NextResponse.json({ success: false, error: 'Faculty Full Name is required.' }, { status: 400 });
    }

    if (!isCollegeEmail(normalizedEmail)) {
      return NextResponse.json({ success: false, error: `Invalid college email '${normalizedEmail}'. Must end with @bvcgroup.in.` }, { status: 400 });
    }

    // Check duplicate email
    const existingEmail = await db.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          { email: trimmedEmail }
        ]
      }
    });

    if (existingEmail) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    // Check duplicate employee ID or phone
    if (rawEmpId) {
      const existingEmp = await db.user.findFirst({ where: { employeeId: rawEmpId } });
      if (existingEmp) {
        return NextResponse.json({ success: false, error: `Faculty with Employee ID '${rawEmpId}' already exists.` }, { status: 409 });
      }
    }

    if (rawPhone && rawPhone.length === 10) {
      const existingPhone = await db.user.findFirst({ where: { phone: rawPhone } });
      if (existingPhone) {
        return NextResponse.json({ success: false, error: `Faculty with phone number '${rawPhone}' already exists.` }, { status: 409 });
      }
    }

    // Generate secure temporary password if none provided
    const rawTempPassword = password && password.trim().length >= 4 
      ? password.trim() 
      : generateSecureTemporaryPassword();

    const hashedPassword = hashPassword(rawTempPassword);

    const workspaceData = JSON.stringify({
      mustChangePassword: true,
      passwordStatus: 'INITIAL_PENDING',
      accountStatus: accountStatus || 'ACTIVE',
      designation: designation || 'Assistant Professor',
      initialPassword: rawTempPassword,
      createdAt: new Date().toISOString()
    });

    const faculty = await db.user.create({
      data: {
        fullName: rawName,
        email: normalizedEmail,
        password: hashedPassword,
        role: 'FACULTY',
        employeeId: rawEmpId,
        phone: rawPhone || null,
        department: `${formatBranchCode(department)} Department`,
        college: 'BVCEC',
        organization: 'Bonam Venkatachalam Engineering College',
        workspaceData
      }
    });

    // Audit log
    await db.auditLog.create({
      data: {
        userId: faculty.id,
        role: 'HOD',
        action: 'FACULTY_REGISTERED',
        details: `Registered new faculty: ${faculty.fullName} (${faculty.email})`
      }
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      faculty,
      temporaryPassword: rawTempPassword,
      message: `Faculty ${faculty.fullName} registered successfully.`
    });
  } catch (error) {
    console.error('Error creating faculty:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, action, fullName, email, employeeId, phone, department, designation } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Faculty ID is required for updating.' }, { status: 400 });
    }

    const faculty = await db.user.findUnique({ where: { id } });
    if (!faculty) {
      return NextResponse.json({ success: false, error: 'Faculty not found.' }, { status: 404 });
    }

    let ws = {};
    try {
      if (faculty.workspaceData) ws = JSON.parse(faculty.workspaceData);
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
          details: `HOD reset password for faculty member ${faculty.fullName} (${faculty.email})`
        }
      }).catch(() => {});

      return NextResponse.json({
        success: true,
        temporaryPassword: newTempPassword,
        message: `Password reset successfully for ${faculty.fullName}. Temporary password generated.`
      });
    }

    // Action 2: Toggle Active / Inactive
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
        message: `Faculty account set to ${newStatus}.`
      });
    }

    // Action 3: Edit Faculty Details
    const updateData = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (employeeId) updateData.employeeId = employeeId.trim();
    if (phone !== undefined) updateData.phone = phone ? String(phone).trim() : null;
    if (department) updateData.department = department.trim();

    if (designation) {
      ws.designation = designation.trim();
      updateData.workspaceData = JSON.stringify(ws);
    }

    if (email && email.trim()) {
      const trimmedEmail = email.trim().toLowerCase();
      const normalizedEmail = trimmedEmail.includes('@') ? trimmedEmail : `${trimmedEmail}@bvcgroup.in`;
      
      const emailConflict = await db.user.findFirst({
        where: {
          email: normalizedEmail,
          NOT: { id }
        }
      });
      if (emailConflict) {
        return NextResponse.json({ success: false, error: 'Another account already uses this email address.' }, { status: 409 });
      }
      updateData.email = normalizedEmail;
    }

    const updated = await db.user.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({
      success: true,
      faculty: updated,
      message: `Faculty ${updated.fullName} updated successfully.`
    });
  } catch (error) {
    console.error('Error updating faculty:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Faculty ID is required.' }, { status: 400 });
    }

    const faculty = await db.user.findUnique({ where: { id } });
    if (!faculty) {
      return NextResponse.json({ success: false, error: 'Faculty member not found.' }, { status: 404 });
    }

    await db.facultyAllocation.deleteMany({ where: { facultyId: id } });
    await db.task.deleteMany({ where: { facultyId: id } });
    await db.user.delete({ where: { id } });

    await db.auditLog.create({
      data: {
        role: 'HOD',
        action: 'FACULTY_DELETED',
        details: `Deleted faculty account: ${faculty.fullName} (${faculty.email})`
      }
    }).catch(() => {});

    return NextResponse.json({ success: true, message: `Faculty ${faculty.fullName} removed successfully.` });
  } catch (error) {
    console.error('Error deleting faculty:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
