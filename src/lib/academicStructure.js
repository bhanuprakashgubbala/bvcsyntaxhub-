import crypto from 'crypto';

export const STANDARD_DEPARTMENTS = [
  { code: 'CSE', name: 'Computer Science and Engineering' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'CSM', name: 'Computer Science and Engineering (Artificial Intelligence & Machine Learning)' },
  { code: 'CAD', name: 'Computer Science and Engineering (Data Science)' },
  { code: 'AIML', name: 'Artificial Intelligence and Machine Learning' },
  { code: 'ECE', name: 'Electronics and Communication Engineering' },
  { code: 'EEE', name: 'Electrical and Electronics Engineering' },
  { code: 'MECH', name: 'Mechanical Engineering' },
  { code: 'CIVIL', name: 'Civil Engineering' }
];

export const ACADEMIC_YEARS = [
  { roman: 'I', label: 'First Year', yearsRange: '2025-2026' },
  { roman: 'II', label: 'Second Year', yearsRange: '2025-2026' },
  { roman: 'III', label: 'Third Year', yearsRange: '2025-2026' },
  { roman: 'IV', label: 'Fourth Year', yearsRange: '2025-2026' }
];

export const STANDARD_SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Normalizes any year string ("First Year", "1", "1st Year", "I", "II Year", "2")
 * into canonical Roman Numeral: 'I' | 'II' | 'III' | 'IV'
 */
export function formatAcademicYearRoman(input) {
  if (!input) return 'I';
  const str = String(input).trim().toUpperCase();

  // If already prefixed with Roman like I-CSE-A or II
  if (str.startsWith('IV') || str.includes('FOURTH') || str.includes('4')) return 'IV';
  if (str.startsWith('III') || str.includes('THIRD') || str.includes('3')) return 'III';
  if (str.startsWith('II') || str.includes('SECOND') || str.includes('2')) return 'II';
  if (str.startsWith('I') || str.includes('FIRST') || str.includes('1')) return 'I';

  return 'I';
}

/**
 * Normalizes branch name or department into canonical code (e.g. "CSE", "CSM", "CAD", "IT", "ECE")
 */
export function formatBranchCode(input) {
  if (!input) return 'CSE';
  const str = String(input).trim().toUpperCase();

  // If already a clean short branch code (2 to 6 uppercase letters/numbers without spaces)
  if (/^[A-Z0-9]{2,6}$/.test(str)) {
    return str;
  }

  // Explicit mappings for descriptive department names
  if (str.includes('AIML')) return 'AIML';
  if (str.includes('MACHINE') || str.includes('AI & ML') || str.includes('ARTIFICIAL INTELLIGENCE')) return 'CSM';
  if (str.includes('DATA SCIENCE') || str.includes('DESIGN') || str.includes('CAD')) return 'CAD';
  if (str.includes('INFORMATION') || str.includes('IT')) return 'IT';
  if (str.includes('COMMUNICATION') || str.includes('ECE')) return 'ECE';
  if (str.includes('ELECTRICAL') || str.includes('EEE')) return 'EEE';
  if (str.includes('MECHANICAL') || str.includes('MECH')) return 'MECH';
  if (str.includes('CIVIL')) return 'CIVIL';
  if (str.includes('COMPUTER') || str.includes('CSE')) return 'CSE';

  // Fallback: strip non-alphanumeric, limit to 6 chars
  const cleaned = str.replace(/[^A-Z0-9]/g, '').slice(0, 6);
  return cleaned || 'CSE';
}

/**
 * Normalizes section letter ("A", "B", "Section A", "CSE-A", etc.) into uppercase letter
 */
export function formatSectionLetter(input) {
  if (!input) return 'A';
  const str = String(input).trim().toUpperCase();

  // If format is like I-CSE-A or CSE-A, extract last letter
  const match = str.match(/([A-Z])$/);
  if (match) return match[1];

  return str.slice(0, 1) || 'A';
}

/**
 * Generates dynamic section name adhering to institutional format:
 * {YearRoman}-{BranchCode}-{SectionLetter}
 * e.g. "I-CSE-A", "II-CSM-A", "I-CAD-A", "II-CSE-B", "I-IT-B"
 */
export function generateDynamicSectionName(academicYear, branch, section) {
  const roman = formatAcademicYearRoman(academicYear);
  const branchCode = formatBranchCode(branch);
  const secLetter = formatSectionLetter(section);
  return `${roman}-${branchCode}-${secLetter}`;
}

/**
 * Generates high-entropy secure temporary password
 * Meets complexity rules: Uppercase, Lowercase, Number, Special Character
 */
export function generateSecureTemporaryPassword() {
  const hex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `Bvc#${hex}!`;
}

/**
 * Finds or creates Department and Section dynamically in the SQLite database
 */
export async function resolveOrCreateDepartmentAndSection(db, { branch, academicYear, section, semester }) {
  const branchCode = formatBranchCode(branch);
  const romanYear = formatAcademicYearRoman(academicYear);
  const secLetter = formatSectionLetter(section);
  const dynamicName = `${romanYear}-${branchCode}-${secLetter}`;

  // 1. Resolve or create Department
  let department = await db.department.findUnique({
    where: { code: branchCode }
  });

  if (!department) {
    const matchedStd = STANDARD_DEPARTMENTS.find(d => d.code === branchCode);
    const deptName = matchedStd ? matchedStd.name : `${branchCode} Department`;
    department = await db.department.create({
      data: {
        code: branchCode,
        name: deptName,
        college: 'Bonam Venkatachalam Engineering College, Odalaravu'
      }
    });
  }

  // 2. Resolve or create Section
  const dbAcademicYear = '2025-2026';
  const defaultSemester = semester || (
    romanYear === 'I' ? 'I/II Semester' :
    romanYear === 'II' ? 'IV Semester (2-2)' :
    romanYear === 'III' ? 'VI Semester (3-2)' : 'VIII Semester (4-2)'
  );

  let secRecord = await db.section.findFirst({
    where: {
      OR: [
        { name: dynamicName },
        // Also check if legacy section name like CSE-A matches if requested branch is CSE
        ...(branchCode === 'CSE' && romanYear === 'II' ? [{ name: `CSE-${secLetter}` }] : [])
      ]
    }
  });

  if (!secRecord) {
    secRecord = await db.section.create({
      data: {
        name: dynamicName,
        departmentId: department.id,
        academicYear: dbAcademicYear,
        semester: defaultSemester
      }
    });
  } else if (secRecord.name !== dynamicName && branchCode === 'CSE' && romanYear === 'II') {
    // If it was legacy 'CSE-A', update its name to 'II-CSE-A' for consistency if needed, or leave as is
    // We update name to canonical dynamicName
    try {
      secRecord = await db.section.update({
        where: { id: secRecord.id },
        data: { name: dynamicName, departmentId: department.id }
      });
    } catch {}
  }

  return {
    department,
    section: secRecord,
    dynamicSectionName: dynamicName
  };
}
