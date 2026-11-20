import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getLearningHubStore, isContentVisibleToStudent } from '@/lib/learningHubStore';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId') || searchParams.get('userId');
    const branch = (searchParams.get('branch') || '').trim();
    const section = (searchParams.get('section') || '').trim();
    const moduleType = searchParams.get('module'); // optional: 'codearena' | 'practice' | 'visualizer' | 'typing' | 'courses' | 'lsrw'

    const store = getLearningHubStore();

    // 1. Fetch DB problems and user submissions for Code Arena
    let dbProblems = [];
    let userAcceptedProblemIds = new Set();
    let userSubmissions = [];

    try {
      dbProblems = await db.problem.findMany({
        orderBy: { points: 'asc' }
      });
      if (studentId) {
        userSubmissions = await db.submission.findMany({
          where: { userId: studentId },
          orderBy: { createdAt: 'desc' }
        });
        userSubmissions.forEach(s => {
          if (s.status === 'Accepted' || s.status === 'SUCCESS') {
            userAcceptedProblemIds.add(s.problemId);
          }
        });
      }
    } catch (dbErr) {
      console.warn('DB read warning in learning-hub/content:', dbErr.message);
    }

    // Merge store problems with DB problems
    const mergedProblems = [...store.codeArena.problems];
    dbProblems.forEach(dp => {
      if (!mergedProblems.some(p => p.id === dp.id || p.title.toLowerCase() === dp.title.toLowerCase())) {
        mergedProblems.push({
          id: dp.id,
          title: dp.title,
          difficulty: dp.difficulty || 'Medium',
          points: dp.points || 10,
          category: 'Algorithms',
          description: dp.description || '',
          targetBranches: ["ALL"],
          targetSections: ["ALL"],
          isPublished: true
        });
      }
    });

    // 2. Filter content based on student's branch and section
    const filterList = (items) => {
      if (!branch && !section) return items.filter(i => i.isPublished !== false);
      return items.filter(item => isContentVisibleToStudent(item, branch, section));
    };

    // Calculate individual student stats
    const studentHistory = (studentId && store.studentProgress?.[studentId]) || {
      drillAttempts: {},
      typingBestWpm: 0,
      typingAttempts: [],
      courseProgress: {},
      lsrwSubmissions: []
    };

    // Tag each problem with this specific student's solved status
    const studentProblems = filterList(mergedProblems).map(p => ({
      ...p,
      isSolved: userAcceptedProblemIds.has(p.id) || (studentHistory.solvedProblems || []).includes(p.id)
    }));

    const totalProblems = studentProblems.length;
    const solvedCount = studentProblems.filter(p => p.isSolved).length;
    const unsolvedCount = totalProblems - solvedCount;
    const completionPercent = totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

    const responsePayload = {
      success: true,
      codeArena: {
        categories: store.codeArena.categories,
        problems: studentProblems,
        stats: {
          total: totalProblems,
          solved: solvedCount,
          unsolved: unsolvedCount,
          completionPercent,
          rank: studentId ? Math.max(1, 45 - solvedCount * 2) : 42
        }
      },
      practiceArena: {
        categories: store.practiceArena.categories,
        activities: filterList(store.practiceArena.activities).map(act => ({
          ...act,
          isCompleted: !!studentHistory.drillAttempts?.[act.id],
          lastScore: studentHistory.drillAttempts?.[act.id]?.score || null
        }))
      },
      visualizerTechniques: filterList(store.visualizerTechniques),
      typingTests: filterList(store.typingTests),
      programmingLanguages: filterList(store.programmingLanguages),
      courses: filterList(store.courses).map(c => {
        const completedLessons = studentHistory.courseProgress?.[c.id] || [];
        const totalLessons = c.lessons?.length || 1;
        const progressPercent = Math.min(100, Math.round((completedLessons.length / totalLessons) * 100));
        return {
          ...c,
          completedLessons,
          progressPercent
        };
      }),
      lsrw: {
        listening: filterList(store.lsrw.listening),
        speaking: filterList(store.lsrw.speaking),
        reading: filterList(store.lsrw.reading),
        writing: filterList(store.lsrw.writing)
      },
      studentHistory
    };

    if (moduleType && responsePayload[moduleType]) {
      return NextResponse.json({ success: true, [moduleType]: responsePayload[moduleType] });
    }

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error('GET /api/learning-hub/content error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
