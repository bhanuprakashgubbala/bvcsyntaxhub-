import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req, context) {
  try {
    const params = await context.params;
    const examId = params?.id;

    if (!examId) {
      return NextResponse.json({ success: false, error: 'Exam ID is required' }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');

    const exam = await db.exam.findUnique({
      where: { id: examId },
      include: {
        subject: true,
        section: true,
        faculty: { select: { fullName: true, email: true } }
      }
    });

    if (!exam) {
      return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });
    }

    // Parse problem IDs and fetch actual problem definitions
    let parsedProblemIds = [];
    try {
      parsedProblemIds = typeof exam.problemIds === 'string' ? JSON.parse(exam.problemIds) : (exam.problemIds || []);
    } catch {
      parsedProblemIds = [];
    }

    let problems = [];
    if (parsedProblemIds.length > 0) {
      problems = await db.problem.findMany({
        where: { id: { in: parsedProblemIds } },
        include: {
          testCaseList: {
            where: { isHidden: false },
            select: { id: true, input: true, expectedOutput: true, points: true, isHidden: true }
          }
        }
      });
    } else {
      // Fallback to top 2 problems
      problems = await db.problem.findMany({
        take: 2,
        include: {
          testCaseList: {
            where: { isHidden: false },
            select: { id: true, input: true, expectedOutput: true, points: true, isHidden: true }
          }
        }
      });
    }

    let session = null;
    if (studentId) {
      session = await db.examSession.findUnique({
        where: {
          examId_studentId: {
            examId,
            studentId
          }
        }
      });
    }

    return NextResponse.json({
      success: true,
      exam,
      problems,
      session
    });
  } catch (error) {
    console.error('Fetch exam details error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
