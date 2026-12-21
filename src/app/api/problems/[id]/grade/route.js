import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { evaluateSubmission, normalizeLineEndings } from '@/lib/compiler/evaluator';

export async function POST(req, context) {
  try {
    const resolvedParams = await context.params;
    const problemId = resolvedParams?.id;

    if (!problemId) {
      return NextResponse.json({ success: false, error: 'Problem ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const {
      code,
      language,
      userId,
      server = 'default'
    } = body;

    if (!code || !code.trim()) {
      return NextResponse.json({ success: false, error: 'Code cannot be empty' }, { status: 400 });
    }

    // 1. Resolve Target Problem and Test Cases
    const problem = await db.problem.findUnique({
      where: { id: problemId },
      include: {
        testCaseList: {
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!problem) {
      return NextResponse.json({ success: false, error: 'Problem not found' }, { status: 404 });
    }

    // Compile list of test cases (prefer relational TestCase table, fallback to JSON field)
    let testCases = [];
    if (problem.testCaseList && problem.testCaseList.length > 0) {
      testCases = problem.testCaseList.map(tc => ({
        id: tc.id,
        name: tc.isHidden ? 'Hidden Test Case' : `Test Case`,
        input: tc.input,
        expected: tc.expectedOutput,
        isHidden: tc.isHidden,
        points: tc.points
      }));
    } else if (problem.testCases) {
      try {
        testCases = typeof problem.testCases === 'string' ? JSON.parse(problem.testCases) : problem.testCases;
      } catch (e) {
        testCases = [];
      }
    }

    // If still empty, supply a basic default case
    if (testCases.length === 0) {
      testCases = [
        { id: 1, name: 'Default Verification Case', input: '', expected: '', isHidden: false }
      ];
    }

    // 2. Resolve Student / User identity
    let targetUserId = userId;
    if (!targetUserId) {
      const firstUser = await db.user.findFirst();
      if (firstUser) targetUserId = firstUser.id;
    }

    // 3. Execute Code against all test cases via central multi-server execution layer
    const evalResult = await evaluateSubmission({
      code,
      language,
      testCases,
      serverId: server,
      maxPoints: problem.points || 10
    });

    // Compute standardized status: ACCEPTED | WRONG_ANSWER | COMPILE_ERROR | TIME_LIMIT_EXCEEDED | RUNTIME_ERROR
    let standardizedStatus = 'WRONG_ANSWER';
    if (evalResult.status === 'Accepted') standardizedStatus = 'ACCEPTED';
    else if (evalResult.status === 'Compilation Error') standardizedStatus = 'COMPILE_ERROR';
    else if (evalResult.status === 'Time Limit Exceeded') standardizedStatus = 'TIME_LIMIT_EXCEEDED';
    else if (evalResult.status === 'Runtime Error') standardizedStatus = 'RUNTIME_ERROR';

    const totalCases = evalResult.totalTestCases;
    const passedCases = evalResult.passedTestCases;
    const passPercentage = totalCases > 0 ? Math.round((passedCases / totalCases) * 100) : 0;
    const isAccepted = standardizedStatus === 'ACCEPTED';

    // 4. Idempotent Point Awarding: award points ONCE per problem
    let pointsAwardedNow = 0;
    let alreadyAwarded = false;

    if (targetUserId && isAccepted) {
      // Check if user already has an accepted submission for this problem
      const previousAccepted = await db.submission.findFirst({
        where: {
          userId: targetUserId,
          problemId: problem.id,
          status: 'ACCEPTED'
        }
      });

      if (!previousAccepted) {
        pointsAwardedNow = problem.points || 10;
        await db.user.update({
          where: { id: targetUserId },
          data: {
            totalPoints: {
              increment: pointsAwardedNow
            }
          }
        });
      } else {
        alreadyAwarded = true;
      }
    }

    // 5. Record submission in database
    let submission = null;
    if (targetUserId) {
      submission = await db.submission.create({
        data: {
          userId: targetUserId,
          problemId: problem.id,
          language: language || 'python',
          code,
          status: standardizedStatus,
          executionTimeMs: evalResult.executionTimeMs,
          passedTestCases: passedCases,
          totalTestCases: totalCases
        }
      });
    }

    // 6. Detailed Diff & Masking for Frontend Presentation
    const detailedTestCases = evalResult.testCaseResults.map((tc, idx) => {
      if (tc.isHidden) {
        return {
          id: tc.id || idx + 1,
          name: `Hidden Test Case #${idx + 1}`,
          isHidden: true,
          status: tc.passed ? 'PASSED' : 'FAILED',
          passed: tc.passed,
          executionTime: tc.executionTime,
          input: '[LOCKED - Hidden Test Case]',
          expected: '[LOCKED - Hidden Test Case]',
          actual: tc.passed ? '[PASSED]' : '[INCORRECT OUTPUT]',
          diff: null
        };
      }

      const normActual = normalizeLineEndings(tc.actual || '').trim();
      const normExpected = normalizeLineEndings(tc.expected || '').trim();

      return {
        id: tc.id || idx + 1,
        name: tc.name || `Test Case #${idx + 1}`,
        isHidden: false,
        status: tc.passed ? 'PASSED' : 'FAILED',
        passed: tc.passed,
        executionTime: tc.executionTime,
        input: tc.input,
        expected: normExpected,
        actual: normActual,
        error: tc.error || null,
        diff: tc.passed ? null : {
          expected: normExpected,
          actual: normActual,
          match: false
        }
      };
    });

    return NextResponse.json({
      success: true,
      problemId: problem.id,
      status: standardizedStatus,
      isAccepted,
      passPercentage,
      passedTestCases: passedCases,
      totalTestCases: totalCases,
      executionTimeMs: evalResult.executionTimeMs,
      serverUsed: evalResult.serverUsed,
      pointsAwardedNow,
      alreadyAwarded,
      testCaseResults: detailedTestCases,
      submission
    });
  } catch (error) {
    console.error('Grading API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
