import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const facultyId = searchParams.get('facultyId');

    if (!facultyId) {
      return NextResponse.json({ success: false, error: 'Faculty ID is required' }, { status: 400 });
    }

    // Resolve faculty user to get read notification IDs from workspaceData
    const facultyUser = await db.user.findFirst({
      where: {
        OR: [
          { id: facultyId },
          { employeeId: facultyId },
          { email: facultyId }
        ]
      }
    });

    let readIds = new Set();
    if (facultyUser?.workspaceData) {
      try {
        const parsed = JSON.parse(facultyUser.workspaceData);
        if (Array.isArray(parsed?.readNotifications)) {
          readIds = new Set(parsed.readNotifications);
        }
      } catch (e) {}
    }

    // 1. Find tasks created by this faculty
    const tasks = await db.task.findMany({
      where: {
        OR: [
          { facultyId: facultyUser ? facultyUser.id : facultyId },
          { facultyId }
        ]
      },
      select: { id: true }
    });
    const taskIds = tasks.map(t => t.id);

    // 2. Find allocations for this faculty
    const allocations = await db.facultyAllocation.findMany({
      where: {
        OR: [
          { facultyId: facultyUser ? facultyUser.id : facultyId },
          { facultyId }
        ]
      },
      select: { subjectId: true, sectionId: true }
    });

    const allocConditions = allocations.map(a => ({
      subjectId: a.subjectId,
      sectionId: a.sectionId
    }));

    // 3. Query all submitted or resubmitted observations matching faculty, task, or allocation
    const orConditions = [
      { facultyId: facultyUser ? facultyUser.id : facultyId },
      { facultyId: facultyId }
    ];
    if (taskIds.length > 0) {
      orConditions.push({ taskId: { in: taskIds } });
    }
    if (allocConditions.length > 0) {
      orConditions.push(...allocConditions);
    }

    const observations = await db.digitalObservation.findMany({
      where: {
        OR: orConditions,
        status: {
          in: ['SUBMITTED_FOR_EVALUATION', 'RESUBMITTED', 'SUBMITTED', 'APPROVED', 'CORRECTION_REQUIRED']
        }
      },
      include: {
        task: {
          select: { id: true, title: true, experimentNumber: true, language: true }
        },
        student: {
          select: { id: true, fullName: true, rollNumber: true, email: true }
        },
        subject: {
          select: { id: true, name: true, code: true }
        },
        section: {
          select: { id: true, name: true }
        }
      },
      orderBy: { submittedAt: 'desc' },
      take: 50
    });

    const notifications = observations.map(obs => {
      const isRead = readIds.has(obs.id);
      return {
        id: obs.id,
        observationId: obs.id,
        taskId: obs.taskId,
        experimentNumber: obs.task?.experimentNumber || obs.experimentNumber,
        experimentTitle: obs.task?.title || obs.experimentName,
        studentName: obs.student?.fullName || 'Student',
        rollNumber: obs.student?.rollNumber || '',
        subjectName: obs.subject?.name || '',
        sectionName: obs.section?.name || '',
        status: obs.status,
        submittedAt: obs.submittedAt || obs.updatedAt,
        aiMarks: obs.aiRecommendedMarks,
        facultyMarks: obs.facultyFinalMarks,
        isRead
      };
    });

    const unreadCount = notifications.filter(n => !n.isRead && (n.status === 'SUBMITTED_FOR_EVALUATION' || n.status === 'RESUBMITTED')).length;

    return NextResponse.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    console.error('Error in faculty notifications GET:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { facultyId, markReadIds, markAllRead } = body;

    if (!facultyId) {
      return NextResponse.json({ success: false, error: 'Faculty ID is required' }, { status: 400 });
    }

    const facultyUser = await db.user.findFirst({
      where: {
        OR: [
          { id: facultyId },
          { employeeId: facultyId },
          { email: facultyId }
        ]
      }
    });

    if (!facultyUser) {
      return NextResponse.json({ success: false, error: 'Faculty user not found' }, { status: 404 });
    }

    let existingData = {};
    try {
      if (facultyUser.workspaceData) {
        existingData = JSON.parse(facultyUser.workspaceData);
      }
    } catch (e) {}

    const currentRead = new Set(Array.isArray(existingData.readNotifications) ? existingData.readNotifications : []);

    if (markAllRead) {
      // Find all observation IDs for this faculty
      const allObs = await db.digitalObservation.findMany({
        where: {
          OR: [
            { facultyId: facultyUser.id },
            { task: { facultyId: facultyUser.id } }
          ]
        },
        select: { id: true }
      });
      allObs.forEach(o => currentRead.add(o.id));
    } else if (Array.isArray(markReadIds)) {
      markReadIds.forEach(id => currentRead.add(id));
    }

    existingData.readNotifications = Array.from(currentRead);

    await db.user.update({
      where: { id: facultyUser.id },
      data: {
        workspaceData: JSON.stringify(existingData)
      }
    });

    return NextResponse.json({
      success: true,
      readCount: currentRead.size
    });
  } catch (error) {
    console.error('Error in faculty notifications POST:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
