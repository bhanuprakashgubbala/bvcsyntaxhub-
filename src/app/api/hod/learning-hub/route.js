import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getLearningHubStore, saveLearningHubStore, extractYoutubeId } from '@/lib/learningHubStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const store = getLearningHubStore();

    // 1. Fetch live departments and sections from DB
    const [departments, sections] = await Promise.all([
      db.department.findMany({ orderBy: { code: 'asc' } }),
      db.section.findMany({ 
        orderBy: { name: 'asc' },
        include: { department: true, _count: { select: { students: true } } }
      })
    ]);

    // Available branches
    const availableBranches = [
      { code: 'ALL', name: 'All College Branches' },
      ...departments.map(d => ({ code: d.code, name: d.name }))
    ];

    // Available dynamic sections
    const availableSections = [
      { id: 'ALL', name: 'All Academic Sections' },
      ...sections.map(s => ({
        id: s.id,
        name: s.name,
        deptCode: s.department?.code || '',
        studentCount: s._count?.students || 0
      }))
    ];

    return NextResponse.json({
      success: true,
      store,
      availableBranches,
      availableSections
    });
  } catch (error) {
    console.error('GET /api/hod/learning-hub error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, module, item, id } = body;

    const store = getLearningHubStore();

    switch (action) {
      // =====================================================================
      // 1. CODE ARENA PROBLEM MANAGEMENT
      // =====================================================================
      case 'save_problem': {
        const prob = item;
        prob.targetBranches = prob.targetBranches?.length ? prob.targetBranches : ['ALL'];
        prob.targetSections = prob.targetSections?.length ? prob.targetSections : ['ALL'];

        if (prob.id) {
          const idx = store.codeArena.problems.findIndex(p => p.id === prob.id);
          if (idx !== -1) {
            store.codeArena.problems[idx] = { ...store.codeArena.problems[idx], ...prob };
          } else {
            store.codeArena.problems.push(prob);
          }
        } else {
          prob.id = `ca-prob-${Date.now()}`;
          prob.isPublished = prob.isPublished !== false;
          store.codeArena.problems.push(prob);
        }

        // Add category to categories list if new
        if (prob.category && !store.codeArena.categories.includes(prob.category)) {
          store.codeArena.categories.push(prob.category);
        }

        // Sync with SQLite Problem table
        try {
          await db.problem.upsert({
            where: { id: prob.id },
            update: {
              title: prob.title,
              difficulty: prob.difficulty || 'Medium',
              description: prob.description || '',
              points: Number(prob.points) || 10,
              testCases: JSON.stringify(prob.sampleTestCases || [])
            },
            create: {
              id: prob.id,
              title: prob.title,
              difficulty: prob.difficulty || 'Medium',
              description: prob.description || '',
              points: Number(prob.points) || 10,
              testCases: JSON.stringify(prob.sampleTestCases || [])
            }
          });
        } catch (dbErr) {
          console.warn('DB problem upsert notice:', dbErr.message);
        }
        break;
      }

      case 'delete_problem': {
        store.codeArena.problems = store.codeArena.problems.filter(p => p.id !== id);
        try {
          await db.problem.delete({ where: { id } }).catch(() => {});
        } catch (e) {}
        break;
      }

      case 'toggle_problem': {
        const p = store.codeArena.problems.find(x => x.id === id);
        if (p) p.isPublished = !p.isPublished;
        break;
      }

      // =====================================================================
      // 2. PRACTICE ARENA MANAGEMENT
      // =====================================================================
      case 'save_practice': {
        const act = item;
        act.youtubeId = extractYoutubeId(act.youtubeUrl);
        act.targetBranches = act.targetBranches?.length ? act.targetBranches : ['ALL'];
        act.targetSections = act.targetSections?.length ? act.targetSections : ['ALL'];
        act.numQuestions = act.questions?.length || 3;

        if (act.id) {
          const idx = store.practiceArena.activities.findIndex(a => a.id === act.id);
          if (idx !== -1) {
            store.practiceArena.activities[idx] = { ...store.practiceArena.activities[idx], ...act };
          } else {
            store.practiceArena.activities.push(act);
          }
        } else {
          act.id = `pa-${Date.now()}`;
          act.isPublished = act.isPublished !== false;
          store.practiceArena.activities.push(act);
        }

        if (act.category && !store.practiceArena.categories.includes(act.category)) {
          store.practiceArena.categories.push(act.category);
        }
        break;
      }

      case 'delete_practice': {
        store.practiceArena.activities = store.practiceArena.activities.filter(a => a.id !== id);
        break;
      }

      case 'toggle_practice': {
        const a = store.practiceArena.activities.find(x => x.id === id);
        if (a) a.isPublished = !a.isPublished;
        break;
      }

      case 'save_practice_category': {
        const cat = (item?.category || item?.name || body.category || '').trim();
        if (cat) {
          if (!store.practiceArena.categories) store.practiceArena.categories = [];
          if (!store.practiceArena.categories.includes(cat)) {
            store.practiceArena.categories.push(cat);
          }
        }
        break;
      }

      // =====================================================================
      // 3. DSA ALGORITHM VISUALIZER TECHNIQUE MANAGEMENT
      // =====================================================================
      case 'save_technique': {
        const tech = item;
        tech.youtubeId = extractYoutubeId(tech.youtubeUrl);
        tech.targetBranches = tech.targetBranches?.length ? tech.targetBranches : ['ALL'];
        tech.targetSections = tech.targetSections?.length ? tech.targetSections : ['ALL'];

        if (tech.id) {
          const idx = store.visualizerTechniques.findIndex(t => t.id === tech.id);
          if (idx !== -1) {
            store.visualizerTechniques[idx] = { ...store.visualizerTechniques[idx], ...tech };
          } else {
            store.visualizerTechniques.push(tech);
          }
        } else {
          tech.id = `tech-${Date.now()}`;
          tech.isPublished = tech.isPublished !== false;
          store.visualizerTechniques.push(tech);
        }
        break;
      }

      case 'delete_technique': {
        store.visualizerTechniques = store.visualizerTechniques.filter(t => t.id !== id);
        break;
      }

      case 'toggle_technique': {
        const t = store.visualizerTechniques.find(x => x.id === id);
        if (t) t.isPublished = !t.isPublished;
        break;
      }

      // =====================================================================
      // 4. TYPING TEST MANAGEMENT
      // =====================================================================
      case 'save_typing_test': {
        const tt = item;
        tt.targetBranches = tt.targetBranches?.length ? tt.targetBranches : ['ALL'];
        tt.targetSections = tt.targetSections?.length ? tt.targetSections : ['ALL'];

        if (tt.id) {
          const idx = store.typingTests.findIndex(t => t.id === tt.id);
          if (idx !== -1) {
            store.typingTests[idx] = { ...store.typingTests[idx], ...tt };
          } else {
            store.typingTests.push(tt);
          }
        } else {
          tt.id = `tt-${Date.now()}`;
          tt.isPublished = tt.isPublished !== false;
          store.typingTests.push(tt);
        }
        break;
      }

      case 'delete_typing_test': {
        store.typingTests = store.typingTests.filter(t => t.id !== id);
        break;
      }

      case 'toggle_typing_test': {
        const t = store.typingTests.find(x => x.id === id);
        if (t) t.isPublished = !t.isPublished;
        break;
      }

      // =====================================================================
      // 5. PROGRAMMING LANGUAGES MANAGEMENT
      // =====================================================================
      case 'save_language': {
        const lang = item;
        lang.targetBranches = lang.targetBranches?.length ? lang.targetBranches : ['ALL'];
        lang.targetSections = lang.targetSections?.length ? lang.targetSections : ['ALL'];

        if (lang.id) {
          const idx = store.programmingLanguages.findIndex(l => l.id === lang.id);
          if (idx !== -1) {
            store.programmingLanguages[idx] = { ...store.programmingLanguages[idx], ...lang };
          } else {
            store.programmingLanguages.push(lang);
          }
        } else {
          lang.id = `lang-${lang.name?.toLowerCase().replace(/[^a-z0-9]/g, '') || Date.now()}`;
          lang.isPublished = lang.isPublished !== false;
          store.programmingLanguages.push(lang);
        }
        break;
      }

      case 'delete_language': {
        store.programmingLanguages = store.programmingLanguages.filter(l => l.id !== id);
        break;
      }

      case 'toggle_language': {
        const l = store.programmingLanguages.find(x => x.id === id);
        if (l) l.isPublished = !l.isPublished;
        break;
      }

      // =====================================================================
      // 6. COURSE MANAGEMENT & UNLIMITED LECTURES
      // =====================================================================
      case 'save_course': {
        const course = item;
        course.targetBranches = course.targetBranches?.length ? course.targetBranches : ['ALL'];
        course.targetSections = course.targetSections?.length ? course.targetSections : ['ALL'];
        if (!course.lessons) course.lessons = [];

        // Ensure each lesson has youtubeId
        course.lessons = course.lessons.map((les, idx) => ({
          ...les,
          id: les.id || (idx + 1),
          order: idx + 1,
          youtubeId: extractYoutubeId(les.youtubeUrl),
          isPublished: les.isPublished !== false
        }));

        if (course.id) {
          const idx = store.courses.findIndex(c => c.id === course.id);
          if (idx !== -1) {
            store.courses[idx] = { ...store.courses[idx], ...course };
          } else {
            store.courses.push(course);
          }
        } else {
          course.id = `course-${Date.now()}`;
          course.isPublished = course.isPublished !== false;
          store.courses.push(course);
        }
        break;
      }

      case 'delete_course': {
        store.courses = store.courses.filter(c => c.id !== id);
        break;
      }

      case 'toggle_course': {
        const c = store.courses.find(x => x.id === id);
        if (c) c.isPublished = !c.isPublished;
        break;
      }

      // =====================================================================
      // 7. LSRW MANAGEMENT
      // =====================================================================
      case 'save_lsrw': {
        const { subType, activity } = item;
        const type = subType || 'listening'; // 'listening' | 'speaking' | 'reading' | 'writing'
        activity.youtubeId = extractYoutubeId(activity.youtubeUrl);
        activity.targetBranches = activity.targetBranches?.length ? activity.targetBranches : ['ALL'];
        activity.targetSections = activity.targetSections?.length ? activity.targetSections : ['ALL'];

        if (!store.lsrw[type]) store.lsrw[type] = [];

        if (activity.id) {
          const idx = store.lsrw[type].findIndex(x => x.id === activity.id);
          if (idx !== -1) {
            store.lsrw[type][idx] = { ...store.lsrw[type][idx], ...activity };
          } else {
            store.lsrw[type].push(activity);
          }
        } else {
          activity.id = `lsrw-${type}-${Date.now()}`;
          activity.isPublished = activity.isPublished !== false;
          store.lsrw[type].push(activity);
        }
        break;
      }

      case 'delete_lsrw': {
        const { subType, targetId } = body;
        const type = subType || 'listening';
        if (store.lsrw[type]) {
          store.lsrw[type] = store.lsrw[type].filter(x => x.id !== (targetId || id));
        }
        break;
      }

      case 'evaluate_lsrw_submission': {
        const { submissionId, studentUserId, marks, remarks, facultyName } = body;
        if (studentUserId && store.studentProgress?.[studentUserId]?.lsrwSubmissions) {
          const sub = store.studentProgress[studentUserId].lsrwSubmissions.find(s => s.id === submissionId);
          if (sub) {
            sub.isEvaluated = true;
            sub.score = marks;
            sub.facultyFeedback = remarks;
            sub.evaluatedByFaculty = facultyName || 'Faculty';
            sub.evaluatedAt = new Date().toISOString();
          }
        }
        break;
      }

      default:
        return NextResponse.json({ success: false, error: `Unknown action: ${action}` }, { status: 400 });
    }

    saveLearningHubStore(store);

    return NextResponse.json({
      success: true,
      message: 'Operation completed and persisted successfully.',
      store
    });
  } catch (error) {
    console.error('POST /api/hod/learning-hub error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
