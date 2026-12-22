import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  STANDARD_DEPARTMENTS,
  ACADEMIC_YEARS,
  formatBranchCode,
  formatAcademicYearRoman,
  formatSectionLetter,
  generateDynamicSectionName,
} from '@/lib/academicStructure';

export const dynamic = 'force-dynamic';

function buildLabCode(deptCode, sectionName, labName, index = 0) {
  const cleanName = String(labName || 'LAB')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6) || 'LAB';
  const secClean = String(sectionName || 'SEC').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return `${deptCode}-${secClean}-${cleanName}-${index + 1}`.slice(0, 32);
}

async function resolveDepartment(tx, input) {
  const code = formatBranchCode(input || 'CSE');
  let dept = await tx.department.findUnique({ where: { code } });
  if (!dept) {
    const matched = STANDARD_DEPARTMENTS.find(d => d.code === code);
    dept = await tx.department.create({
      data: {
        code,
        name: matched ? matched.name : `${code} Department`,
        college: 'Bonam Venkatachalam Engineering College, Odalaravu',
      },
    });
  }
  return dept;
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';
    const departmentId = searchParams.get('departmentId') || '';

    const where = {
      ...(activeOnly ? { isActive: true } : {}),
      ...(departmentId ? { departmentId } : {}),
    };

    const [departments, sections, subjects] = await Promise.all([
      db.department.findMany({
        include: {
          _count: { select: { sections: true, subjects: true } },
        },
        orderBy: { code: 'asc' },
      }),
      db.section.findMany({
        where,
        include: {
          department: true,
          labs: {
            include: {
              _count: {
                select: {
                  allocations: { where: { isActive: true } },
                },
              },
            },
            orderBy: { name: 'asc' },
          },
          allocations: {
            where: { isActive: true },
            include: {
              faculty: { select: { id: true, fullName: true, email: true, employeeId: true, accountStatus: true } },
              subject: { select: { id: true, code: true, name: true } },
              lab: { select: { id: true, name: true, code: true, isActive: true } },
            },
          },
          _count: {
            select: {
              students: true,
              tasks: true,
              observations: true,
              labs: true,
              allocations: true,
            },
          },
        },
        orderBy: [{ academicYear: 'desc' }, { yearOfStudy: 'asc' }, { name: 'asc' }],
      }),
      db.subject.findMany({
        include: {
          _count: { select: { tasks: true, allocations: true } },
        },
        orderBy: { code: 'asc' },
      }),
    ]);

    const byYear = {};
    const bySemester = {};
    let totalLabs = 0;
    let activeSections = 0;

    const enrichedSections = sections.map(s => {
      const uniqueFacultyIds = new Set((s.allocations || []).map(a => a.facultyId));
      const labsCount = s.labs?.length || 0;
      totalLabs += labsCount;
      if (s.isActive) activeSections++;

      const yrKey = `${s.yearOfStudy || 'II'} Year`;
      byYear[yrKey] = (byYear[yrKey] || 0) + 1;

      const semKey = s.semester || 'Unspecified';
      bySemester[semKey] = (bySemester[semKey] || 0) + 1;

      return {
        ...s,
        studentCount: s._count?.students || 0,
        facultyCount: uniqueFacultyIds.size,
        labCount: labsCount,
        taskCount: s._count?.tasks || 0,
      };
    });

    return NextResponse.json({
      success: true,
      departments,
      sections: enrichedSections,
      subjects,
      summary: {
        totalSections: sections.length,
        activeSections,
        totalLabs,
        byYear,
        bySemester,
      },
      academicYears: ACADEMIC_YEARS,
      standardDepartments: STANDARD_DEPARTMENTS,
    });
  } catch (error) {
    console.error('Error fetching sections & labs:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      type,
      action,
      sectionId,
      department = 'CSE',
      academicYear = '2025-2026',
      yearOfStudy = 'II',
      semester = 'IV Semester (2-2)',
      sectionName,
      section,
      capacity = 60,
      labs = [],
      name,
      code,
    } = body;

    if (action === 'ADD_LAB' && sectionId) {
      const labName = String(name || '').trim();
      if (!labName) {
        return NextResponse.json({ success: false, error: 'Lab name is required.' }, { status: 400 });
      }
      const targetSec = await db.section.findUnique({
        where: { id: sectionId },
        include: { department: true, labs: true },
      });
      if (!targetSec) {
        return NextResponse.json({ success: false, error: 'Section not found.' }, { status: 404 });
      }
      const dup = targetSec.labs.find(l => l.name.trim().toLowerCase() === labName.toLowerCase());
      if (dup) {
        return NextResponse.json({ success: false, error: `Lab "${labName}" already exists in ${targetSec.name}.` }, { status: 409 });
      }
      const deptCode = targetSec.department?.code || 'CSE';
      const labCode = String(code || '').trim().toUpperCase() || buildLabCode(deptCode, targetSec.name, labName, targetSec.labs.length);

      const created = await db.$transaction(async (tx) => {
        const lab = await tx.lab.create({
          data: {
            name: labName,
            code: labCode,
            sectionId: targetSec.id,
            isActive: true,
          },
        });
        const existingSub = await tx.subject.findFirst({ where: { name: labName } });
        if (!existingSub) {
          const uniqueSubCode = `SUB-${labCode}-${Math.floor(100 + Math.random() * 900)}`;
          await tx.subject.create({
            data: {
              code: uniqueSubCode,
              name: labName,
              departmentId: targetSec.departmentId,
            },
          }).catch(() => null);
        }
        return lab;
      }, { maxWait: 10000, timeout: 30000 });

      return NextResponse.json({ success: true, lab: created, message: `Lab "${labName}" added to ${targetSec.name}.` });
    }

    if (type === 'department') {
      const deptCode = formatBranchCode(code || name);
      const deptName = String(name || `${deptCode} Department`).trim();
      if (!deptCode) {
        return NextResponse.json({ success: false, error: 'Department code is required.' }, { status: 400 });
      }
      let dept = await db.department.findUnique({ where: { code: deptCode } });
      if (!dept) {
        dept = await db.department.create({
          data: {
            code: deptCode,
            name: deptName,
            college: 'Bonam Venkatachalam Engineering College, Odalaravu',
          },
        });
      }
      return NextResponse.json({ success: true, department: dept, message: `Department ${dept.code} ready.` });
    }

    if (type === 'subject') {
      const subName = String(name || '').trim();
      const subCode = String(code || '').trim().toUpperCase();
      if (!subName || !subCode) {
        return NextResponse.json({ success: false, error: 'Subject code and name are required.' }, { status: 400 });
      }
      const existing = await db.subject.findUnique({ where: { code: subCode } });
      if (existing) {
        return NextResponse.json({ success: false, error: `Subject code "${subCode}" already exists.` }, { status: 409 });
      }
      const subject = await db.subject.create({ data: { name: subName, code: subCode } });
      return NextResponse.json({ success: true, subject });
    }

    const rawSecLetter = String(sectionName || section || name || '').trim();
    if (!rawSecLetter) {
      return NextResponse.json({ success: false, error: 'Section name (e.g. A, B, C) is required.' }, { status: 400 });
    }
    const cleanYearRoman = formatAcademicYearRoman(yearOfStudy);
    const cleanSemester = String(semester || '').trim();
    const cleanAcademicYear = String(academicYear || '2025-2026').trim();
    if (!cleanSemester) {
      return NextResponse.json({ success: false, error: 'Semester is required.' }, { status: 400 });
    }

    const parsedCapacity = Number(capacity);
    if (!Number.isFinite(parsedCapacity) || parsedCapacity < 1 || parsedCapacity > 500) {
      return NextResponse.json({ success: false, error: 'Capacity must be a valid number between 1 and 500.' }, { status: 400 });
    }

    const normalizedLabs = (Array.isArray(labs) ? labs : [])
      .map(item => (typeof item === 'string' ? { name: item.trim(), code: '' } : { name: String(item?.name || '').trim(), code: String(item?.code || '').trim().toUpperCase() }))
      .filter(l => l.name.length > 0);

    const seenLabNames = new Set();
    const uniqueLabs = [];
    for (const l of normalizedLabs) {
      const key = l.name.toLowerCase();
      if (!seenLabNames.has(key)) {
        seenLabNames.add(key);
        uniqueLabs.push(l);
      }
    }

    if (uniqueLabs.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Please add at least one lab associated with this section.' },
        { status: 400 }
      );
    }

    const deptCode = formatBranchCode(department);
    const secLetter = formatSectionLetter(rawSecLetter);
    const dynamicName = generateDynamicSectionName(cleanYearRoman, deptCode, secLetter);

    const existingSection = await db.section.findFirst({
      where: {
        name: dynamicName,
        academicYear: cleanAcademicYear,
        semester: cleanSemester,
      },
    });
    if (existingSection) {
      return NextResponse.json(
        { success: false, error: `Section "${dynamicName}" (${cleanAcademicYear}, ${cleanSemester}) is already registered.` },
        { status: 409 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const dept = await resolveDepartment(tx, deptCode);

      const createdSection = await tx.section.create({
        data: {
          name: dynamicName,
          departmentId: dept.id,
          academicYear: cleanAcademicYear,
          yearOfStudy: cleanYearRoman,
          semester: cleanSemester,
          capacity: Math.floor(parsedCapacity),
          isActive: true,
        },
      });

      const createdLabs = [];
      for (let i = 0; i < uniqueLabs.length; i++) {
        const l = uniqueLabs[i];
        const labCode = l.code || buildLabCode(dept.code, dynamicName, l.name, i);
        const createdLab = await tx.lab.create({
          data: {
            name: l.name,
            code: labCode,
            sectionId: createdSection.id,
            isActive: true,
          },
        });
        createdLabs.push(createdLab);

        const existingSub = await tx.subject.findFirst({
          where: { name: l.name, departmentId: dept.id },
        });
        if (!existingSub) {
          const baseCode = l.code || `${dept.code}-${cleanYearRoman}-${(l.name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'LAB')}`;
          const codeTaken = await tx.subject.findUnique({ where: { code: baseCode } });
          await tx.subject.create({
            data: {
              code: codeTaken ? `${baseCode}-${Math.floor(100 + Math.random() * 900)}` : baseCode,
              name: l.name,
              departmentId: dept.id,
            },
          }).catch(() => null);
        }
      }

      await tx.auditLog.create({
        data: {
          role: 'HOD',
          action: 'CLASS_REGISTERED',
          details: `Registered section ${dynamicName} (${cleanAcademicYear}, ${cleanSemester}) with ${createdLabs.length} labs: ${createdLabs.map(l => l.name).join(', ')}`,
        },
      }).catch(() => null);

      return { section: { ...createdSection, department: dept, labs: createdLabs }, labs: createdLabs };
    }, { maxWait: 10000, timeout: 30000 });

    return NextResponse.json({
      success: true,
      section: result.section,
      labs: result.labs,
      message: `Class ${result.section.name} registered with ${result.labs.length} lab(s).`,
    });
  } catch (error) {
    console.error('Error creating class/section:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { action, id, labId, name, code, department, academicYear, yearOfStudy, semester, sectionName, capacity, isActive } = body;

    if (action === 'TOGGLE_STATUS' && id) {
      const sec = await db.section.findUnique({ where: { id } });
      if (!sec) return NextResponse.json({ success: false, error: 'Section not found.' }, { status: 404 });
      const updated = await db.section.update({
        where: { id },
        data: { isActive: typeof isActive === 'boolean' ? isActive : !sec.isActive },
      });
      return NextResponse.json({
        success: true,
        section: updated,
        message: `Section ${updated.name} is now ${updated.isActive ? 'ACTIVE' : 'INACTIVE'}.`,
      });
    }

    if (action === 'UPDATE_LAB' && labId) {
      const labName = String(name || '').trim();
      const existingLab = await db.lab.findUnique({ where: { id: labId } });
      if (!existingLab) return NextResponse.json({ success: false, error: 'Lab not found.' }, { status: 404 });

      if (labName && labName.toLowerCase() !== existingLab.name.toLowerCase()) {
        const dup = await db.lab.findFirst({
          where: {
            sectionId: existingLab.sectionId,
            name: labName,
            NOT: { id: labId },
          },
        });
        if (dup) {
          return NextResponse.json({ success: false, error: `Another lab named "${labName}" already exists in this section.` }, { status: 409 });
        }
      }

      const updatedLab = await db.lab.update({
        where: { id: labId },
        data: {
          ...(labName ? { name: labName } : {}),
          ...(code !== undefined ? { code: String(code || '').trim().toUpperCase() || null } : {}),
          ...(typeof isActive === 'boolean' ? { isActive } : {}),
        },
      });
      return NextResponse.json({ success: true, lab: updatedLab, message: `Lab "${updatedLab.name}" updated.` });
    }

    if (action === 'REMOVE_LAB' && labId) {
      const lab = await db.lab.findUnique({
        where: { id: labId },
        include: {
          _count: { select: { allocations: { where: { isActive: true } } } },
        },
      });
      if (!lab) return NextResponse.json({ success: false, error: 'Lab not found.' }, { status: 404 });
      if (lab._count.allocations > 0) {
        return NextResponse.json(
          { success: false, error: `Cannot remove "${lab.name}": it has ${lab._count.allocations} active faculty allocation(s). Reassign or remove the allocation first.` },
          { status: 400 }
        );
      }
      await db.lab.delete({ where: { id: labId } });
      return NextResponse.json({ success: true, message: `Lab "${lab.name}" removed.` });
    }

    if (!id) return NextResponse.json({ success: false, error: 'Section ID is required.' }, { status: 400 });
    const existing = await db.section.findUnique({ where: { id }, include: { department: true } });
    if (!existing) return NextResponse.json({ success: false, error: 'Section not found.' }, { status: 404 });

    const nextDeptCode = department ? formatBranchCode(department) : (existing.department?.code || 'CSE');
    const nextYear = yearOfStudy ? formatAcademicYearRoman(yearOfStudy) : (existing.yearOfStudy || 'II');
    const nextSecLetter = sectionName ? formatSectionLetter(sectionName) : formatSectionLetter(existing.name);
    const nextName = generateDynamicSectionName(nextYear, nextDeptCode, nextSecLetter);
    const nextAcademicYear = academicYear ? String(academicYear).trim() : existing.academicYear;
    const nextSemester = semester ? String(semester).trim() : existing.semester;

    const conflict = await db.section.findFirst({
      where: {
        name: nextName,
        academicYear: nextAcademicYear,
        semester: nextSemester,
        NOT: { id },
      },
    });
    if (conflict) {
      return NextResponse.json({ success: false, error: `Section "${nextName}" (${nextAcademicYear}, ${nextSemester}) already exists.` }, { status: 409 });
    }

    const updated = await db.$transaction(async (tx) => {
      const dept = await resolveDepartment(tx, nextDeptCode);
      return tx.section.update({
        where: { id },
        data: {
          name: nextName,
          departmentId: dept.id,
          academicYear: nextAcademicYear,
          yearOfStudy: nextYear,
          semester: nextSemester,
          ...(capacity !== undefined ? { capacity: Math.max(1, Math.min(500, Number(capacity) || 60)) } : {}),
          ...(typeof isActive === 'boolean' ? { isActive } : {}),
        },
        include: { department: true, labs: true },
      });
    }, { maxWait: 10000, timeout: 30000 });

    return NextResponse.json({ success: true, section: updated, message: `Section ${updated.name} updated.` });
  } catch (error) {
    console.error('Error updating section/lab:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const labId = searchParams.get('labId');

    if (labId) {
      const lab = await db.lab.findUnique({
        where: { id: labId },
        include: { _count: { select: { allocations: { where: { isActive: true } } } } },
      });
      if (!lab) return NextResponse.json({ success: false, error: 'Lab not found.' }, { status: 404 });
      if (lab._count.allocations > 0) {
        return NextResponse.json({
          success: false,
          error: `Cannot delete lab "${lab.name}": it is actively allocated to ${lab._count.allocations} faculty member(s).`,
        }, { status: 400 });
      }
      await db.lab.delete({ where: { id: labId } });
      return NextResponse.json({ success: true, message: `Lab "${lab.name}" deleted.` });
    }

    if (!id) return NextResponse.json({ success: false, error: 'Section ID is required.' }, { status: 400 });
    const section = await db.section.findUnique({
      where: { id },
      include: { _count: { select: { students: true, tasks: true, allocations: true } } },
    });
    if (!section) return NextResponse.json({ success: false, error: 'Section not found.' }, { status: 404 });
    if (section._count.students > 0 || section._count.tasks > 0 || section._count.allocations > 0) {
      return NextResponse.json({
        success: false,
        error: `Cannot delete section ${section.name}: linked to ${section._count.students} student(s), ${section._count.allocations} allocation(s), and ${section._count.tasks} task(s).`,
      }, { status: 400 });
    }
    await db.section.delete({ where: { id } });
    return NextResponse.json({ success: true, message: `Section ${section.name} removed.` });
  } catch (error) {
    console.error('Error deleting section:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
