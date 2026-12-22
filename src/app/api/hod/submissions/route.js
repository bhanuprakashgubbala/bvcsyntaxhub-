import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

function finalizeLeaderboard(mapObj) {
  return Object.values(mapObj)
    .map(item => {
      const avgNum = item.evaluatedMarksCount > 0
        ? Number((item.totalMarksSum / item.evaluatedMarksCount).toFixed(1))
        : null;
      const completionRate = item.totalSubmissions > 0
        ? Number(((item.approvedCount / item.totalSubmissions) * 100).toFixed(1))
        : 0;
      return {
        ...item,
        averageMarks: avgNum !== null ? avgNum.toFixed(1) : 'N/A',
        averageMarksNumeric: avgNum,
        completionRate,
      };
    })
    .sort((a, b) => {
      if (b.approvedCount !== a.approvedCount) return b.approvedCount - a.approvedCount;
      if (b.totalSubmissions !== a.totalSubmissions) return b.totalSubmissions - a.totalSubmissions;
      return (b.averageMarksNumeric ?? -1) - (a.averageMarksNumeric ?? -1);
    });
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const sectionId = searchParams.get('sectionId');
    const subjectId = searchParams.get('subjectId');
    const facultyId = searchParams.get('facultyId');
    const status = searchParams.get('status');

    const where = {
      ...(sectionId && sectionId !== 'ALL' ? { sectionId } : {}),
      ...(subjectId && subjectId !== 'ALL' ? { subjectId } : {}),
      ...(facultyId && facultyId !== 'ALL' ? { facultyId } : {}),
      ...(status && status !== 'ALL' ? { status } : {}),
    };

    const observations = await db.digitalObservation.findMany({
      where,
      include: {
        task: {
          select: { id: true, title: true, experimentNumber: true, maxMarks: true, facultyId: true },
        },
        student: {
          select: { id: true, fullName: true, rollNumber: true, email: true, department: true },
        },
        subject: {
          select: { id: true, name: true, code: true },
        },
        section: {
          select: {
            id: true,
            name: true,
            _count: { select: { students: true } },
          },
        },
        faculty: {
          select: { id: true, fullName: true, email: true, employeeId: true },
        },
        history: {
          orderBy: { submittedAt: 'desc' },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });

    const totalSubmissions = observations.length;
    const approvedCount = observations.filter(o => o.status === 'APPROVED' || o.status === 'EVALUATED').length;
    const correctionCount = observations.filter(o => o.status === 'CORRECTION_REQUIRED').length;
    const rejectedCount = observations.filter(o => o.status === 'REJECTED').length;
    const pendingCount = observations.filter(o =>
      ['SUBMITTED_FOR_EVALUATION', 'RESUBMITTED', 'SUBMITTED', 'AI_EVALUATION_COMPLETED', 'FACULTY_REVIEW_PENDING'].includes(o.status)
    ).length;

    const facultyMap = {};
    const sectionMap = {};
    const subjectMap = {};

    for (const obs of observations) {
      const isApproved = obs.status === 'APPROVED' || obs.status === 'EVALUATED';
      const isCorrection = obs.status === 'CORRECTION_REQUIRED';
      const isRejected = obs.status === 'REJECTED';
      const rawMark = obs.facultyFinalMarks ?? obs.marksAwarded;
      const hasMark = isApproved && typeof rawMark === 'number' && Number.isFinite(rawMark);

      const fId = obs.facultyId || obs.task?.facultyId || 'unassigned';
      const fName = obs.faculty?.fullName || 'Assigned Faculty';
      if (!facultyMap[fId]) {
        facultyMap[fId] = {
          facultyId: fId,
          facultyName: fName,
          employeeId: obs.faculty?.employeeId || '',
          totalSubmissions: 0,
          approvedCount: 0,
          pendingCount: 0,
          correctionCount: 0,
          rejectedCount: 0,
          totalMarksSum: 0,
          evaluatedMarksCount: 0,
        };
      }
      facultyMap[fId].totalSubmissions++;
      if (isApproved) facultyMap[fId].approvedCount++;
      else if (isCorrection) facultyMap[fId].correctionCount++;
      else if (isRejected) facultyMap[fId].rejectedCount++;
      else facultyMap[fId].pendingCount++;
      if (hasMark) {
        facultyMap[fId].totalMarksSum += rawMark;
        facultyMap[fId].evaluatedMarksCount++;
      }

      const sKey = obs.section?.id || obs.section?.name || 'unassigned';
      const sName = obs.section?.name || 'Unassigned';
      if (!sectionMap[sKey]) {
        sectionMap[sKey] = {
          sectionId: obs.section?.id || sKey,
          sectionName: sName,
          studentCount: obs.section?._count?.students || 0,
          totalSubmissions: 0,
          approvedCount: 0,
          pendingCount: 0,
          correctionCount: 0,
          rejectedCount: 0,
          totalMarksSum: 0,
          evaluatedMarksCount: 0,
        };
      }
      sectionMap[sKey].totalSubmissions++;
      if (isApproved) sectionMap[sKey].approvedCount++;
      else if (isCorrection) sectionMap[sKey].correctionCount++;
      else if (isRejected) sectionMap[sKey].rejectedCount++;
      else sectionMap[sKey].pendingCount++;
      if (hasMark) {
        sectionMap[sKey].totalMarksSum += rawMark;
        sectionMap[sKey].evaluatedMarksCount++;
      }

      const subKey = obs.subject?.id || obs.subject?.name || 'unassigned';
      const subName = obs.subject?.name || 'Unassigned Subject';
      if (!subjectMap[subKey]) {
        subjectMap[subKey] = {
          subjectId: obs.subject?.id || subKey,
          subjectName: subName,
          subjectCode: obs.subject?.code || '',
          totalSubmissions: 0,
          approvedCount: 0,
          pendingCount: 0,
          correctionCount: 0,
          rejectedCount: 0,
          totalMarksSum: 0,
          evaluatedMarksCount: 0,
        };
      }
      subjectMap[subKey].totalSubmissions++;
      if (isApproved) subjectMap[subKey].approvedCount++;
      else if (isCorrection) subjectMap[subKey].correctionCount++;
      else if (isRejected) subjectMap[subKey].rejectedCount++;
      else subjectMap[subKey].pendingCount++;
      if (hasMark) {
        subjectMap[subKey].totalMarksSum += rawMark;
        subjectMap[subKey].evaluatedMarksCount++;
      }
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalSubmissions,
        evaluatedCount: approvedCount,
        approvedCount,
        correctionCount,
        rejectedCount,
        pendingCount,
      },
      facultyStats: finalizeLeaderboard(facultyMap),
      sectionStats: finalizeLeaderboard(sectionMap),
      subjectStats: finalizeLeaderboard(subjectMap),
      observations,
    });
  } catch (error) {
    console.error('Error fetching department submissions:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
