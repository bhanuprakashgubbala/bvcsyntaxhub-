import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { hashPassword, isCollegeEmail } from '@/lib/authCrypto';
import {
  STANDARD_DEPARTMENTS,
  formatBranchCode,
  formatAcademicYearRoman,
  formatSectionLetter,
  generateDynamicSectionName,
} from '@/lib/academicStructure';

export const dynamic = 'force-dynamic';

function isTenDigitPin(pwd) {
  return /^\d{10}$/.test(String(pwd || '').trim());
}

function getField(row, candidates) {
  const keys = Object.keys(row || {});
  for (const c of candidates) {
    const target = c.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match = keys.find(k => k.toLowerCase().replace(/[^a-z0-9]/g, '') === target);
    if (match !== undefined && row[match] !== null && row[match] !== undefined) {
      return String(row[match]).trim();
    }
  }
  return '';
}

function buildLabCode(deptCode, sectionName, labName, index = 0) {
  const cleanName = String(labName || 'LAB').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'LAB';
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

async function resolveOrCreateSubject(tx, name, departmentId) {
  const cleanName = String(name || '').trim();
  let sub = await tx.subject.findFirst({ where: { name: cleanName } });
  if (!sub) {
    const slug = cleanName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'SUB';
    const taken = await tx.subject.findUnique({ where: { code: slug } });
    const code = taken ? `${slug}-${crypto.randomInt(100, 999)}` : slug;
    sub = await tx.subject.create({
      data: { code, name: cleanName, departmentId: departmentId || null },
    });
  }
  return sub;
}

async function handleClassBulk(rows) {
  const results = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      const deptInput = getField(row, ['Department', 'Dept', 'Branch']) || 'CSE';
      const academicYear = getField(row, ['Academic Year', 'AcademicYear', 'Year Range']) || '2025-2026';
      const yearOfStudy = formatAcademicYearRoman(getField(row, ['Year of Study', 'YearOfStudy', 'Year']) || 'II');
      const semester = getField(row, ['Semester', 'Sem']) || 'IV Semester (2-2)';
      const sectionRaw = getField(row, ['Section', 'Section Name', 'SectionName']);
      const capRaw = getField(row, ['Capacity', 'Student Capacity', 'Max Students']) || '60';
      const labsRaw = getField(row, ['Labs', 'Associated Labs', 'Lab Names', 'Lab']);

      if (!sectionRaw) throw new Error('Section is required (e.g. A, B, C).');
      const labNames = labsRaw
        .split(/[,;|]/)
        .map(s => s.trim())
        .filter(Boolean);
      const uniqueLabs = Array.from(new Map(labNames.map(n => [n.toLowerCase(), n])).values());
      if (uniqueLabs.length === 0) throw new Error('At least one lab is required (comma-separated).');

      const capacity = Math.max(1, Math.min(500, parseInt(capRaw, 10) || 60));
      const deptCode = formatBranchCode(deptInput);
      const secLetter = formatSectionLetter(sectionRaw);
      const dynamicName = generateDynamicSectionName(yearOfStudy, deptCode, secLetter);

      const existing = await db.section.findFirst({
        where: { name: dynamicName, academicYear, semester },
      });
      if (existing) throw new Error(`Section "${dynamicName}" (${academicYear}, ${semester}) already exists.`);

      await db.$transaction(async (tx) => {
        const dept = await resolveDepartment(tx, deptCode);
        const createdSection = await tx.section.create({
          data: {
            name: dynamicName,
            departmentId: dept.id,
            academicYear,
            yearOfStudy,
            semester,
            capacity,
            isActive: true,
          },
        });
        for (let idx = 0; idx < uniqueLabs.length; idx++) {
          const lName = uniqueLabs[idx];
          await tx.lab.create({
            data: {
              name: lName,
              code: buildLabCode(dept.code, dynamicName, lName, idx),
              sectionId: createdSection.id,
              isActive: true,
            },
          });
          await resolveOrCreateSubject(tx, lName, dept.id).catch(() => null);
        }
      });

      results.push({ row: rowNum, key: dynamicName, ok: true, message: `Registered ${dynamicName} with ${uniqueLabs.length} lab(s).` });
    } catch (err) {
      results.push({ row: rowNum, key: getField(row, ['Section', 'Section Name']) || `Row ${rowNum}`, ok: false, message: err.message });
    }
  }
  return results;
}

async function handleFacultyBulk(rows) {
  const results = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      const empId = getField(row, ['Faculty ID', 'FacultyID', 'Employee ID', 'EmployeeId']).toUpperCase();
      const fullName = getField(row, ['Faculty Full Name', 'Full Name', 'Name', 'Faculty Name']);
      const password = getField(row, ['Password', 'Initial Password', 'PIN']);
      const department = getField(row, ['Department', 'Dept', 'Branch']) || 'CSE';
      const emailInput = getField(row, ['Email', 'Official Email']);
      const sectionInput = getField(row, ['Section', 'Section Name', 'Class']);
      const labInput = getField(row, ['Lab', 'Lab Name', 'Assigned Lab']);
      const subjectInput = getField(row, ['Subject', 'Subject Name', 'Assigned Subject']) || labInput;

      if (!empId || !fullName) throw new Error('Faculty ID and Faculty Full Name are required.');
      if (!sectionInput || !labInput) throw new Error('Section and Lab are required.');

      // Find section (match exact name like II-CSE-A or trailing letter)
      const secMatch = await db.section.findFirst({
        where: {
          isActive: true,
          OR: [
            { name: sectionInput.toUpperCase() },
            { name: sectionInput },
          ],
        },
        include: { labs: true },
      });
      if (!secMatch) throw new Error(`Active section "${sectionInput}" not found. Register the class first.`);

      const labMatch = secMatch.labs.find(l => l.name.toLowerCase() === labInput.toLowerCase());
      if (!labMatch) throw new Error(`Lab "${labInput}" not found in section "${secMatch.name}".`);

      // Reuse existing faculty if same Faculty ID (supports multi-allocation rows!)
      let faculty = await db.user.findFirst({ where: { employeeId: empId, role: 'FACULTY' } });
      let createdNewFaculty = false;

      if (!faculty) {
        if (!isTenDigitPin(password)) {
          throw new Error('Password must be exactly 10 numeric digits for new faculty.');
        }
        const safeSlug = empId.toLowerCase().replace(/[^a-z0-9._-]/g, '');
        const email = (emailInput || `${safeSlug}@bvcgroup.in`).toLowerCase();
        if (!isCollegeEmail(email)) throw new Error(`Invalid email "${email}". Must end with @bvcgroup.in.`);
        const dupEmail = await db.user.findUnique({ where: { email } });
        if (dupEmail) throw new Error(`Email "${email}" is already used by another account.`);

        faculty = await db.user.create({
          data: {
            fullName,
            email,
            password: hashPassword(password),
            role: 'FACULTY',
            employeeId: empId,
            department: `${formatBranchCode(department)} Department`,
            college: 'BVCEC',
            organization: 'Bonam Venkatachalam Engineering College',
            accountStatus: 'ACTIVE',
            mustChangePassword: true,
            sessionVersion: 1,
            workspaceData: JSON.stringify({
              mustChangePassword: true,
              passwordStatus: 'INITIAL_PENDING',
              accountStatus: 'ACTIVE',
              designation: 'Assistant Professor',
              createdAt: new Date().toISOString(),
            }),
          },
        });
        createdNewFaculty = true;
      }

      await db.$transaction(async (tx) => {
        const subject = await resolveOrCreateSubject(tx, subjectInput, secMatch.departmentId);
        const dupAlloc = await tx.facultyAllocation.findFirst({
          where: {
            facultyId: faculty.id,
            sectionId: secMatch.id,
            subjectId: subject.id,
            academicYear: secMatch.academicYear,
          },
        });
        if (!dupAlloc) {
          await tx.facultyAllocation.create({
            data: {
              facultyId: faculty.id,
              sectionId: secMatch.id,
              labId: labMatch.id,
              subjectId: subject.id,
              academicYear: secMatch.academicYear,
              isActive: true,
            },
          });
        }
      });

      results.push({
        row: rowNum,
        key: empId,
        ok: true,
        message: `${createdNewFaculty ? 'Registered faculty & allocated' : 'Added allocation to'} ${secMatch.name} → ${labMatch.name}.`,
      });
    } catch (err) {
      results.push({
        row: rowNum,
        key: getField(row, ['Faculty ID', 'Employee ID']) || `Row ${rowNum}`,
        ok: false,
        message: err.message,
      });
    }
  }
  return results;
}

async function handleStudentBulk(rows) {
  const results = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;
    try {
      const roll = getField(row, ['Register Number', 'Student ID', 'Roll Number', 'RegisterNumber', 'StudentID']).toUpperCase();
      const fullName = getField(row, ['Student Full Name', 'Full Name', 'Student Name', 'Name']);
      const password = getField(row, ['Password', 'Initial Password', 'PIN']);
      const emailInput = getField(row, ['Email', 'College Email']);
      const deptInput = getField(row, ['Department', 'Dept', 'Branch']);
      const yearInput = getField(row, ['Academic Year', 'Year', 'Year of Study']);
      const semInput = getField(row, ['Semester', 'Sem']);
      const sectionInput = getField(row, ['Section', 'Section Name', 'Class']);

      if (!roll || !fullName) throw new Error('Register Number and Student Full Name are required.');
      if (!isTenDigitPin(password)) throw new Error('Password must be exactly 10 numeric digits.');
      if (!sectionInput) throw new Error('Section is required.');

      const secMatch = await db.section.findFirst({
        where: {
          isActive: true,
          OR: [
            { name: sectionInput.toUpperCase() },
            { name: sectionInput },
          ],
          ...(semInput ? { semester: semInput } : {}),
        },
        include: { department: true },
      });
      if (!secMatch) throw new Error(`Active section "${sectionInput}" not found. Register the class first.`);

      const email = (emailInput || `${roll.toLowerCase()}@bvcgroup.in`).toLowerCase();
      if (!isCollegeEmail(email)) throw new Error(`Invalid email "${email}". Must end with @bvcgroup.in.`);

      const [dupEmail, dupRoll] = await Promise.all([
        db.user.findUnique({ where: { email } }),
        db.user.findFirst({ where: { OR: [{ rollNumber: roll }, { studentId: roll }] } }),
      ]);
      if (dupRoll) throw new Error(`Register number "${roll}" is already registered.`);
      if (dupEmail) throw new Error(`Email "${email}" is already registered.`);

      const deptCode = secMatch.department?.code || formatBranchCode(deptInput || 'CSE');

      await db.user.create({
        data: {
          fullName,
          email,
          password: hashPassword(password),
          rollNumber: roll,
          studentId: roll,
          role: 'STUDENT',
          sectionId: secMatch.id,
          department: `${deptCode} Department`,
          batchYear: yearInput || secMatch.academicYear,
          college: 'BVCEC',
          organization: 'Bonam Venkatachalam Engineering College',
          accountStatus: 'ACTIVE',
          mustChangePassword: true,
          sessionVersion: 1,
          workspaceData: JSON.stringify({
            mustChangePassword: true,
            passwordStatus: 'INITIAL_PENDING',
            accountStatus: 'ACTIVE',
            createdAt: new Date().toISOString(),
          }),
        },
      });

      results.push({ row: rowNum, key: roll, ok: true, message: `Registered ${fullName} into ${secMatch.name}.` });
    } catch (err) {
      results.push({
        row: rowNum,
        key: getField(row, ['Register Number', 'Student ID', 'Roll Number']) || `Row ${rowNum}`,
        ok: false,
        message: err.message,
      });
    }
  }
  return results;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { type, rows } = body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'No rows found in uploaded file.' }, { status: 400 });
    }

    if (rows.length > 500) {
      return NextResponse.json({ success: false, error: 'Maximum 500 rows per upload batch.' }, { status: 400 });
    }

    let results = [];
    if (type === 'class') {
      results = await handleClassBulk(rows);
    } else if (type === 'faculty') {
      results = await handleFacultyBulk(rows);
    } else if (type === 'student') {
      results = await handleStudentBulk(rows);
    } else {
      return NextResponse.json({ success: false, error: 'Invalid bulk upload type.' }, { status: 400 });
    }

    const succeeded = results.filter(r => r.ok).length;
    const failed = results.filter(r => !r.ok).length;

    await db.auditLog.create({
      data: {
        role: 'HOD',
        action: `BULK_${String(type).toUpperCase()}_IMPORT`,
        details: `Bulk ${type} import completed: ${succeeded} succeeded, ${failed} failed out of ${rows.length} row(s).`,
      },
    }).catch(() => null);

    return NextResponse.json({
      success: true,
      summary: { total: rows.length, succeeded, failed },
      results,
      message: `Bulk import complete: ${succeeded} succeeded, ${failed} failed.`,
    });
  } catch (error) {
    console.error('Bulk import error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
