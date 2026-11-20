import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { 
  STANDARD_DEPARTMENTS, 
  ACADEMIC_YEARS, 
  generateDynamicSectionName, 
  resolveOrCreateDepartmentAndSection,
  formatBranchCode,
  formatAcademicYearRoman,
  formatSectionLetter
} from '@/lib/academicStructure';

export const dynamic = 'force-dynamic';

const DEFAULT_YEARS = [
  { roman: 'I', label: 'First Year', sem: 'I/II Semester' },
  { roman: 'II', label: 'Second Year', sem: 'IV Semester (2-2)' },
  { roman: 'III', label: 'Third Year', sem: 'VI Semester (3-2)' },
  { roman: 'IV', label: 'Fourth Year', sem: 'VIII Semester (4-2)' }
];
const DEFAULT_SECTION_LETTERS = ['A', 'B', 'C'];

async function ensureDefaultSectionsForDepartment(deptId, deptCode) {
  const created = [];
  const normalizedDeptCode = formatBranchCode(deptCode);
  for (const yr of DEFAULT_YEARS) {
    for (const letter of DEFAULT_SECTION_LETTERS) {
      const secName = `${yr.roman}-${normalizedDeptCode}-${letter}`;
      const existing = await db.section.findFirst({
        where: {
          OR: [
            { name: secName },
            ...(normalizedDeptCode === 'CSE' && yr.roman === 'II' ? [{ name: `CSE-${letter}` }] : [])
          ]
        }
      });
      if (!existing) {
        const newSec = await db.section.create({
          data: {
            name: secName,
            departmentId: deptId,
            academicYear: '2025-2026',
            semester: yr.sem
          }
        }).catch(() => null);
        if (newSec) created.push(newSec);
      } else if (existing.departmentId !== deptId || (existing.name !== secName && normalizedDeptCode === 'CSE' && yr.roman === 'II')) {
        await db.section.update({
          where: { id: existing.id },
          data: { name: secName, departmentId: deptId }
        }).catch(() => null);
      }
    }
  }
  return created;
}

export async function GET(req) {
  try {
    // 1. Ensure Standard College Departments & Default Sections (A, B, C for Years I, II, III, IV)
    for (const stdDept of STANDARD_DEPARTMENTS) {
      let dept = await db.department.findUnique({ where: { code: stdDept.code } });
      if (!dept) {
        dept = await db.department.create({
          data: {
            code: stdDept.code,
            name: stdDept.name,
            college: 'Bonam Venkatachalam Engineering College, Odalaravu'
          }
        }).catch(() => null);
      }
      if (dept) {
        await ensureDefaultSectionsForDepartment(dept.id, stdDept.code);
      }
    }

    // 2. Query Departments
    const departments = await db.department.findMany({
      include: {
        _count: { select: { sections: true, subjects: true } }
      },
      orderBy: { code: 'asc' }
    });

    // 3. Query Sections with relations
    const sections = await db.section.findMany({
      include: {
        department: true,
        _count: { select: { students: true, tasks: true, observations: true } },
        allocations: {
          include: {
            faculty: { select: { id: true, fullName: true, email: true, employeeId: true } },
            subject: { select: { id: true, code: true, name: true } }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    // 4. Query Subjects
    const subjects = await db.subject.findMany({
      include: {
        _count: { select: { tasks: true, allocations: true } }
      },
      orderBy: { code: 'asc' }
    });

    return NextResponse.json({
      success: true,
      departments,
      sections,
      subjects,
      academicYears: ACADEMIC_YEARS,
      standardDepartments: STANDARD_DEPARTMENTS
    });
  } catch (error) {
    console.error('Error fetching sections & academic structure:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      type, 
      name, 
      code, 
      branch, 
      academicYear = 'First Year', 
      section: sectionLetter = 'A', 
      semester 
    } = body;

    // Handle Department Creation
    if (type === 'department') {
      const deptCode = formatBranchCode(code || name);
      const deptName = name || `${deptCode} Department`;

      if (!deptCode) {
        return NextResponse.json({ success: false, error: 'Department code is required (e.g. CSM, CAD).' }, { status: 400 });
      }

      let department = await db.department.findUnique({ where: { code: deptCode } });
      if (!department) {
        department = await db.department.create({
          data: {
            code: deptCode,
            name: deptName,
            college: 'Bonam Venkatachalam Engineering College, Odalaravu'
          }
        });
      }

      // Auto-provision default sections (A, B, C for I, II, III, IV Years) so the branch immediately appears in the sections queue
      const createdSections = await ensureDefaultSectionsForDepartment(department.id, deptCode);

      return NextResponse.json({ 
        success: true, 
        department, 
        createdSections,
        message: `Department ${deptCode} created with dynamic sections (Years I to IV, Sections A, B, C) in the queue.` 
      });
    }

    // Handle Subject Creation
    if (type === 'subject') {
      if (!name || !code) {
        return NextResponse.json({ success: false, error: 'Subject code and name are required' }, { status: 400 });
      }
      const existing = await db.subject.findUnique({ where: { code } });
      if (existing) {
        return NextResponse.json({ success: false, error: 'Subject with this code already exists' }, { status: 409 });
      }
      const subject = await db.subject.create({
        data: { name, code }
      });
      return NextResponse.json({ success: true, subject });
    }

    // Default: Dynamic Section Creation
    const targetBranch = branch || (name ? formatBranchCode(name) : 'CSE');
    const targetYear = academicYear || 'First Year';
    const targetSecLetter = sectionLetter || (name ? formatSectionLetter(name) : 'A');

    const result = await resolveOrCreateDepartmentAndSection(db, {
      branch: targetBranch,
      academicYear: targetYear,
      section: targetSecLetter,
      semester
    });

    return NextResponse.json({
      success: true,
      section: result.section,
      dynamicSectionName: result.dynamicSectionName,
      message: `Section ${result.dynamicSectionName} created and synchronized.`
    });
  } catch (error) {
    console.error('Error creating section/department:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Section ID is required' }, { status: 400 });
    }

    const section = await db.section.findUnique({
      where: { id },
      include: {
        _count: { select: { students: true, tasks: true } }
      }
    });

    if (!section) {
      return NextResponse.json({ success: false, error: 'Section not found' }, { status: 404 });
    }

    if (section._count.students > 0 || section._count.tasks > 0) {
      return NextResponse.json({
        success: false,
        error: `Cannot delete section ${section.name}: ${section._count.students} students and ${section._count.tasks} lab tasks are currently linked.`
      }, { status: 400 });
    }

    await db.facultyAllocation.deleteMany({ where: { sectionId: id } });
    await db.section.delete({ where: { id } });

    return NextResponse.json({ success: true, message: `Section ${section.name} removed successfully.` });
  } catch (error) {
    console.error('Error deleting section:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
