import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req, context) {
  try {
    const params = await context.params;
    const examId = params?.id;

    if (!examId) {
      return NextResponse.json({ success: false, error: 'Exam ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const {
      studentId,
      action = 'START', // 'START' | 'TAB_SWITCH' | 'FULLSCREEN_EXIT' | 'SUBMIT'
      score = 0
    } = body;

    let targetStudentId = studentId;
    if (!targetStudentId) {
      const student = await db.user.findFirst({ where: { role: 'STUDENT' } }) || await db.user.findFirst();
      if (student) targetStudentId = student.id;
    }

    const exam = await db.exam.findUnique({
      where: { id: examId }
    });

    if (!exam) {
      return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });
    }

    // Find or create student exam session
    let session = await db.examSession.findUnique({
      where: {
        examId_studentId: {
          examId,
          studentId: targetStudentId
        }
      }
    });

    if (!session) {
      session = await db.examSession.create({
        data: {
          examId,
          studentId: targetStudentId,
          status: 'IN_PROGRESS',
          tabSwitchCount: 0,
          fullscreenExitCount: 0,
          violationLogs: JSON.stringify([{ action: 'SESSION_INITIALIZED', timestamp: new Date().toISOString() }])
        }
      });
    }

    let updatedLogs = [];
    try {
      updatedLogs = session.violationLogs ? JSON.parse(session.violationLogs) : [];
    } catch {
      updatedLogs = [];
    }

    let tabSwitchCount = session.tabSwitchCount;
    let fullscreenExitCount = session.fullscreenExitCount;
    let status = session.status;

    if (action === 'TAB_SWITCH') {
      tabSwitchCount += 1;
      updatedLogs.push({ action: 'TAB_SWITCH_DETECTED', count: tabSwitchCount, timestamp: new Date().toISOString() });
      if (tabSwitchCount >= exam.maxTabSwitches) {
        status = 'AUTO_SUBMITTED';
        updatedLogs.push({ action: 'MAX_TAB_SWITCH_LIMIT_REACHED_AUTO_SUBMIT', timestamp: new Date().toISOString() });
      }
    } else if (action === 'FULLSCREEN_EXIT') {
      fullscreenExitCount += 1;
      updatedLogs.push({ action: 'FULLSCREEN_EXITED', count: fullscreenExitCount, timestamp: new Date().toISOString() });
    } else if (action === 'SUBMIT') {
      status = 'SUBMITTED';
      updatedLogs.push({ action: 'STUDENT_SUBMITTED_EXAM', timestamp: new Date().toISOString() });
    }

    const updatedSession = await db.examSession.update({
      where: { id: session.id },
      data: {
        tabSwitchCount,
        fullscreenExitCount,
        status,
        score: score > session.score ? score : session.score,
        violationLogs: JSON.stringify(updatedLogs),
        submittedAt: (status === 'SUBMITTED' || status === 'AUTO_SUBMITTED') ? new Date() : session.submittedAt
      }
    });

    return NextResponse.json({
      success: true,
      session: updatedSession,
      isAutoSubmitted: status === 'AUTO_SUBMITTED',
      remainingTabSwitches: Math.max(0, exam.maxTabSwitches - tabSwitchCount)
    });

  } catch (error) {
    console.error('Exam session error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
