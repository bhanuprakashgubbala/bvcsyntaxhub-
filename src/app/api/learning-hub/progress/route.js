import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getLearningHubStore, saveLearningHubStore } from '@/lib/learningHubStore';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userId, studentId, type, data } = body;
    const targetUserId = userId || studentId;

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: 'User identifier required.' }, { status: 400 });
    }

    const store = getLearningHubStore();
    if (!store.studentProgress) store.studentProgress = {};
    if (!store.studentProgress[targetUserId]) {
      store.studentProgress[targetUserId] = {
        solvedProblems: [],
        drillAttempts: {},
        typingBestWpm: 0,
        typingAttempts: [],
        courseProgress: {},
        lsrwSubmissions: []
      };
    }

    const userProg = store.studentProgress[targetUserId];

    switch (type) {
      case 'drill_attempt': {
        // Practice Arena drill submission
        const { activityId, score, totalQuestions, answers } = data || {};
        if (activityId) {
          userProg.drillAttempts[activityId] = {
            score,
            totalQuestions,
            answers,
            completedAt: new Date().toISOString()
          };
        }
        break;
      }

      case 'typing_result': {
        // Typing test result
        const { testId, wpm, accuracy, correctChars, incorrectChars, timeSpent } = data || {};
        const numericWpm = Number(wpm) || 0;
        if (numericWpm > (userProg.typingBestWpm || 0)) {
          userProg.typingBestWpm = numericWpm;
        }
        userProg.typingAttempts.push({
          testId,
          wpm: numericWpm,
          accuracy: Number(accuracy) || 100,
          correctChars,
          incorrectChars,
          timeSpent,
          submittedAt: new Date().toISOString()
        });
        break;
      }

      case 'course_lecture': {
        // Course lecture toggle
        const { courseId, lessonId, isCompleted } = data || {};
        if (courseId && lessonId) {
          if (!userProg.courseProgress[courseId]) userProg.courseProgress[courseId] = [];
          const list = userProg.courseProgress[courseId];
          if (isCompleted !== false) {
            if (!list.includes(lessonId)) list.push(lessonId);
          } else {
            userProg.courseProgress[courseId] = list.filter(id => id !== lessonId);
          }
        }
        break;
      }

      case 'codearena_solve': {
        // Code Arena solved problem
        const { problemId, status, language, code } = data || {};
        if (problemId) {
          if (!userProg.solvedProblems.includes(problemId) && (status === 'Accepted' || status === 'SUCCESS')) {
            userProg.solvedProblems.push(problemId);
          }
          // Also persist in SQLite submission table
          try {
            await db.submission.create({
              data: {
                userId: targetUserId,
                problemId,
                language: language || 'python',
                code: code || '',
                status: status || 'Accepted'
              }
            });
          } catch (e) {
            console.warn('DB submission sync warning:', e.message);
          }
        }
        break;
      }

      case 'lsrw_submission': {
        // LSRW submission (listening, speaking, reading, writing)
        const { activityType, activityId, content, answers, score, studentName, section } = data || {};
        userProg.lsrwSubmissions.push({
          id: `lsrw-sub-${Date.now()}`,
          userId: targetUserId,
          studentName: studentName || 'Student',
          section: section || 'General',
          activityType,
          activityId,
          content,
          answers,
          score: score ?? null,
          submittedAt: new Date().toISOString(),
          facultyFeedback: null,
          isEvaluated: false
        });
        break;
      }

      default:
        break;
    }

    saveLearningHubStore(store);

    return NextResponse.json({
      success: true,
      message: 'Progress recorded successfully.',
      progress: userProg
    });
  } catch (error) {
    console.error('POST /api/learning-hub/progress error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
