import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [faculties, sections, labs, tasks, observations] = await Promise.all([
      db.user.findMany({
        where: { role: 'FACULTY' },
        select: {
          id: true,
          fullName: true,
          employeeId: true,
          email: true,
          department: true,
          accountStatus: true,
          allocations: {
            where: { isActive: true },
            include: {
              section: {
                include: {
                  _count: { select: { students: true } },
                },
              },
              lab: true,
              subject: true,
            },
          },
        },
        orderBy: { fullName: 'asc' },
      }),
      db.section.findMany({
        include: {
          department: true,
          labs: true,
          allocations: {
            where: { isActive: true },
            include: {
              faculty: { select: { id: true, fullName: true, employeeId: true } },
              lab: { select: { id: true, name: true } },
              subject: { select: { id: true, name: true, code: true } },
            },
          },
          _count: { select: { students: true, tasks: true, observations: true } },
        },
        orderBy: [{ yearOfStudy: 'asc' }, { name: 'asc' }],
      }),
      db.lab.count(),
      db.task.findMany({
        select: { id: true, facultyId: true, sectionId: true, subjectId: true, maxMarks: true },
      }),
      db.digitalObservation.findMany({
        select: {
          id: true,
          taskId: true,
          studentId: true,
          facultyId: true,
          sectionId: true,
          subjectId: true,
          status: true,
          facultyFinalMarks: true,
          marksAwarded: true,
        },
      }),
    ]);

    const facultyAnalysis = faculties.map(f => {
      const assignedSectionMap = new Map();
      const assignedLabs = new Set();
      const assignedSubjects = new Set();

      for (const a of f.allocations) {
        if (a.section) assignedSectionMap.set(a.section.id, a.section);
        if (a.lab?.name) assignedLabs.add(a.lab.name);
        if (a.subject?.name) assignedSubjects.add(a.subject.name);
      }

      const assignedStudents = Array.from(assignedSectionMap.values()).reduce(
        (sum, s) => sum + (s._count?.students || 0),
        0
      );

      const fTasks = tasks.filter(t => t.facultyId === f.id);
      const fTaskIds = new Set(fTasks.map(t => t.id));
      const fObs = observations.filter(o => o.facultyId === f.id || fTaskIds.has(o.taskId));
      const approvedObs = fObs.filter(o => o.status === 'APPROVED' || o.status === 'EVALUATED');
      const marksList = approvedObs
        .map(o => o.facultyFinalMarks ?? o.marksAwarded)
        .filter(m => typeof m === 'number' && Number.isFinite(m));

      const uniqueParticipants = new Set(fObs.map(o => o.studentId));
      const avgMarks = marksList.length > 0
        ? Number((marksList.reduce((a, b) => a + b, 0) / marksList.length).toFixed(2))
        : null;

      return {
        id: f.id,
        fullName: f.fullName,
        employeeId: f.employeeId || 'N/A',
        email: f.email,
        accountStatus: f.accountStatus || 'ACTIVE',
        assignedSections: Array.from(assignedSectionMap.values()).map(s => s.name),
        assignedLabs: Array.from(assignedLabs),
        assignedSubjects: Array.from(assignedSubjects),
        assignedStudents,
        tasksCreated: fTasks.length,
        submissionsCount: fObs.length,
        completedCount: approvedObs.length,
        studentParticipation: uniqueParticipants.size,
        averageMarks: avgMarks,
      };
    });

    const classAnalysis = sections.map(s => {
      const sObs = observations.filter(o => o.sectionId === s.id);
      const approvedObs = sObs.filter(o => o.status === 'APPROVED' || o.status === 'EVALUATED');
      const pendingObs = sObs.filter(o =>
        o.status !== 'APPROVED' && o.status !== 'EVALUATED' && o.status !== 'REJECTED'
      );
      const uniqueParticipants = new Set(sObs.map(o => o.studentId));
      const uniqueFaculty = new Map();
      for (const a of s.allocations) {
        if (a.faculty) uniqueFaculty.set(a.faculty.id, a.faculty);
      }

      const marksList = approvedObs
        .map(o => o.facultyFinalMarks ?? o.marksAwarded)
        .filter(m => typeof m === 'number' && Number.isFinite(m));
      const avgMarks = marksList.length > 0
        ? Number((marksList.reduce((a, b) => a + b, 0) / marksList.length).toFixed(2))
        : null;

      return {
        id: s.id,
        name: s.name,
        department: s.department?.code || 'CSE',
        academicYear: s.academicYear,
        yearOfStudy: s.yearOfStudy,
        semester: s.semester,
        capacity: s.capacity,
        isActive: s.isActive,
        studentCount: s._count?.students || 0,
        facultyAssigned: Array.from(uniqueFaculty.values()),
        labs: s.labs.map(l => ({ id: l.id, name: l.name, code: l.code, isActive: l.isActive })),
        tasksCount: s._count?.tasks || 0,
        submissionsCount: sObs.length,
        completedSubmissions: approvedObs.length,
        pendingSubmissions: pendingObs.length,
        participatingStudents: uniqueParticipants.size,
        averageMarks: avgMarks,
      };
    });

    const totalStudents = sections.reduce((sum, s) => sum + (s._count?.students || 0), 0);

    return NextResponse.json({
      success: true,
      totals: {
        totalSections: sections.length,
        totalLabs: labs,
        totalFaculty: faculties.length,
        totalStudents,
        totalTasks: tasks.length,
        totalSubmissions: observations.length,
      },
      facultyAnalysis,
      classAnalysis,
    });
  } catch (error) {
    console.error('Error computing HOD analytics:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
