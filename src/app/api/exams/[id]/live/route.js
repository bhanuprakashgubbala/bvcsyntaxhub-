import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Tokenize code into canonical lexical tokens for plagiarism comparison
 */
function tokenizeCode(code = '') {
  return (code || '')
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '') // remove comments
    .replace(/["'].*?["']/g, 'STR')         // normalize strings
    .replace(/\b\d+\b/g, 'NUM')              // normalize numbers
    .match(/[a-zA-Z_][a-zA-Z0-9_]*|[^\s]/g) || [];
}

/**
 * Compute Jaccard / n-gram token similarity between two submissions
 */
function computePlagiarismSimilarity(codeA, codeB) {
  const tokensA = tokenizeCode(codeA);
  const tokensB = tokenizeCode(codeB);

  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  // Build 3-gram sets
  const getGrams = (tokens, n = 3) => {
    const set = new Set();
    for (let i = 0; i <= tokens.length - n; i++) {
      set.add(tokens.slice(i, i + n).join(' '));
    }
    return set;
  };

  const gramsA = getGrams(tokensA);
  const gramsB = getGrams(tokensB);

  if (gramsA.size === 0 || gramsB.size === 0) return 0;

  let intersection = 0;
  for (const g of gramsA) {
    if (gramsB.has(g)) intersection++;
  }

  const union = gramsA.size + gramsB.size - intersection;
  return union > 0 ? Math.round((intersection / union) * 100) : 0;
}

export async function GET(req, context) {
  try {
    const params = await context.params;
    const examId = params?.id;

    if (!examId) {
      return NextResponse.json({ success: false, error: 'Exam ID is required' }, { status: 400 });
    }

    const exam = await db.exam.findUnique({
      where: { id: examId },
      include: {
        section: {
          include: {
            students: {
              select: {
                id: true,
                fullName: true,
                email: true,
                studentId: true,
                rollNumber: true
              }
            }
          }
        },
        sessions: {
          include: {
            student: {
              select: {
                id: true,
                fullName: true,
                email: true,
                studentId: true
              }
            }
          }
        }
      }
    });

    if (!exam) {
      return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });
    }

    // Parse problem IDs
    let problemIds = [];
    try {
      problemIds = typeof exam.problemIds === 'string' ? JSON.parse(exam.problemIds) : (exam.problemIds || []);
    } catch {
      problemIds = [];
    }

    // Fetch all student submissions for these problems during or related to this exam
    const submissions = await db.submission.findMany({
      where: {
        problemId: { in: problemIds }
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, fullName: true, studentId: true }
        }
      }
    });

    // Map each student in section to their exam live state
    const studentGrid = (exam.section?.students || []).map(student => {
      const session = exam.sessions.find(s => s.studentId === student.id);
      const studentSubs = submissions.filter(s => s.userId === student.id);
      const passedCount = new Set(studentSubs.filter(s => s.status === 'ACCEPTED').map(s => s.problemId)).size;

      return {
        id: student.id,
        name: student.fullName,
        studentId: student.studentId || student.rollNumber || 'STUDENT',
        email: student.email,
        sessionStatus: session?.status || 'NOT_STARTED',
        tabSwitchCount: session?.tabSwitchCount || 0,
        fullscreenExitCount: session?.fullscreenExitCount || 0,
        score: session?.score || (passedCount * 20),
        problemsSolved: passedCount,
        hasViolations: (session?.tabSwitchCount || 0) > 0 || (session?.fullscreenExitCount || 0) > 0,
        isAutoSubmitted: session?.status === 'AUTO_SUBMITTED'
      };
    });

    // Pairwise Plagiarism Analysis for student submissions
    const plagiarismFlags = [];
    const latestSubsByUserAndProblem = new Map();
    for (const sub of submissions) {
      const key = `${sub.userId}:${sub.problemId}`;
      if (!latestSubsByUserAndProblem.has(key)) {
        latestSubsByUserAndProblem.set(key, sub);
      }
    }

    const subList = Array.from(latestSubsByUserAndProblem.values());
    for (let i = 0; i < subList.length; i++) {
      for (let j = i + 1; j < subList.length; j++) {
        const subA = subList[i];
        const subB = subList[j];

        if (subA.problemId === subB.problemId && subA.userId !== subB.userId) {
          const similarity = computePlagiarismSimilarity(subA.code, subB.code);
          if (similarity >= 80) {
            plagiarismFlags.push({
              problemId: subA.problemId,
              studentA: { id: subA.userId, name: subA.user.fullName, studentId: subA.user.studentId },
              studentB: { id: subB.userId, name: subB.user.fullName, studentId: subB.user.studentId },
              similarityPercentage: similarity,
              riskLevel: similarity >= 90 ? 'CRITICAL' : 'HIGH'
            });
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      exam: {
        id: exam.id,
        title: exam.title,
        durationMinutes: exam.durationMinutes,
        maxTabSwitches: exam.maxTabSwitches,
        startTime: exam.startTime,
        endTime: exam.endTime
      },
      students: studentGrid,
      plagiarismFlags,
      totalStudents: studentGrid.length,
      activeStudents: studentGrid.filter(s => s.sessionStatus === 'IN_PROGRESS').length,
      completedStudents: studentGrid.filter(s => s.sessionStatus === 'SUBMITTED' || s.sessionStatus === 'AUTO_SUBMITTED').length
    });

  } catch (error) {
    console.error('Exam live feed error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
