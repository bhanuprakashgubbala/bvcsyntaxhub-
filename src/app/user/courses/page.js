"use client";

import { useState, useEffect } from "react";
import { 
  GraduationCap, 
  ArrowLeft, 
  PlayCircle, 
  Clock, 
  CheckCircle2, 
  BookOpen, 
  FileCode, 
  Award, 
  ChevronRight, 
  Play, 
  ExternalLink,
  Sparkles,
  Share2,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { Youtube } from "@/components/YoutubeIcon";

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedLessonsMap, setCompletedLessonsMap] = useState({});
  const [loading, setLoading] = useState(true);

  // Load courses dynamically from API
  const loadCourses = async () => {
    try {
      setLoading(true);
      const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '') : '';
      const branch = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-branch') || '') : '';
      const section = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-section') || '') : '';

      const res = await fetch(`/api/learning-hub/content?module=courses&studentId=${encodeURIComponent(studentId)}&branch=${encodeURIComponent(branch)}&section=${encodeURIComponent(section)}`);
      const data = await res.json();

      if (data.success && data.courses?.courses?.length) {
        const fetchedCourses = data.courses.courses;
        setCourses(fetchedCourses);
        const defaultCourse = fetchedCourses[0];
        setSelectedCourse(defaultCourse);
        if (defaultCourse.lessons?.length) {
          setActiveLesson(defaultCourse.lessons[0]);
        }

        // Initialize completed lessons map from student progress
        const progMap = {};
        if (data.courses.studentProgress) {
          Object.keys(data.courses.studentProgress).forEach(cId => {
            const lessons = data.courses.studentProgress[cId] || [];
            lessons.forEach(lId => {
              progMap[`${cId}-${lId}`] = true;
            });
          });
        }
        setCompletedLessonsMap(progMap);
      }
    } catch (err) {
      console.error('Error loading courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleSelectCourse = (course) => {
    setSelectedCourse(course);
    if (course.lessons?.length) {
      setActiveLesson(course.lessons[0]);
    }
  };

  const toggleLessonComplete = async (lessonId) => {
    if (!selectedCourse) return;
    const key = `${selectedCourse.id}-${lessonId}`;
    const willBeCompleted = !completedLessonsMap[key];

    setCompletedLessonsMap(prev => ({
      ...prev,
      [key]: willBeCompleted
    }));

    // Post progress to API
    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : null;
    if (studentId) {
      try {
        await fetch('/api/learning-hub/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: studentId,
            type: 'course_lecture',
            data: {
              courseId: selectedCourse.id,
              lessonId,
              isCompleted: willBeCompleted
            }
          })
        });
      } catch (e) {
        console.warn('Error recording course progress:', e);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
        <RefreshCw className="w-8 h-8 text-red-500 animate-spin" />
        <p className="text-xs text-zinc-400">Loading masterclass courses...</p>
      </div>
    );
  }

  if (!selectedCourse || !activeLesson) {
    return (
      <div className="p-12 text-center text-zinc-500">
        No courses available at this time.
      </div>
    );
  }

  // Calculate progress metrics
  const completedCount = selectedCourse.lessons.filter(l => completedLessonsMap[`${selectedCourse.id}-${l.id}`]).length;
  const progressPct = selectedCourse.lessons.length > 0 ? Math.round((completedCount / selectedCourse.lessons.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header matching Screenshot 6 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/user" className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-2">
              <Youtube className="w-6 h-6 text-red-500" />
              Curated Video Lecture Masterclasses
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Stream high-definition technical courses with interactive lesson switching and progress tracking.</p>
          </div>
        </div>

        {/* Course Category Badge matching Screenshot 6 */}
        <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Active Course: <strong className="text-zinc-100">{selectedCourse.category}</strong></span>
        </div>
      </div>

      {/* Course Selector Cards Carousel/Grid matching Screenshot 6 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {courses.map((course) => {
          const isSelected = selectedCourse.id === course.id;
          const courseCompletedCount = (course.lessons || []).filter(l => completedLessonsMap[`${course.id}-${l.id}`]).length;
          const coursePct = course.lessons?.length > 0 ? Math.round((courseCompletedCount / course.lessons.length) * 100) : 0;

          return (
            <div
              key={course.id}
              onClick={() => handleSelectCourse(course)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-zinc-900 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.15)] ring-1 ring-red-500'
                  : 'bg-zinc-950/70 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2 font-mono">
                  <span className="text-red-400 font-semibold">{course.level}</span>
                  <span>{course.duration}</span>
                </div>
                <h3 className="font-bold text-zinc-50 text-sm mb-1.5 line-clamp-1">{course.title}</h3>
                <p className="text-[11px] text-zinc-400 mb-3 truncate">{course.instructor}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 mb-1">
                  <span>{courseCompletedCount}/{course.lessons?.length || 0} Lessons</span>
                  <span>{coursePct}%</span>
                </div>
                <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="h-full bg-red-500 transition-all duration-300"
                    style={{ width: `${coursePct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Video Theatre & Lesson Syllabus matching Screenshot 6 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Embedded YouTube Player & Lesson Notes (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="w-full bg-black border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative aspect-video">
            <iframe
              key={activeLesson.youtubeId || activeLesson.id}
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${activeLesson.youtubeId || 'ZVnjOPwW4VY'}?autoplay=1&rel=0&modestbranding=1`}
              title={activeLesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>

          {/* Active Lesson Header & Controls */}
          <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
              <div>
                <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider">
                  {selectedCourse.title}
                </span>
                <h2 className="text-xl font-bold text-zinc-50 mt-0.5">{activeLesson.title}</h2>
                <div className="flex items-center gap-4 text-xs text-zinc-400 font-mono mt-1">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-zinc-500" /> Duration: {activeLesson.duration}</span>
                  <span>•</span>
                  <span>Instructor: {selectedCourse.instructor}</span>
                </div>
              </div>

              <button
                onClick={() => toggleLessonComplete(activeLesson.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border shrink-0 ${
                  completedLessonsMap[`${selectedCourse.id}-${activeLesson.id}`]
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-700 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{completedLessonsMap[`${selectedCourse.id}-${activeLesson.id}`] ? 'Completed ✓' : 'Mark Lesson Complete'}</span>
              </button>
            </div>

            {/* Lecture Notes */}
            {activeLesson.notes && (
              <div>
                <h4 className="font-bold text-zinc-100 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 font-mono">
                  <BookOpen className="w-3.5 h-3.5 text-red-400" /> Lecture Key Concepts & Engineering Notes:
                </h4>
                <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-950/70 p-4 rounded-xl border border-zinc-800/80">
                  {activeLesson.notes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Course Curriculum matching Screenshot 6 */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800">
              <div>
                <h3 className="font-bold text-zinc-50 text-base">Course Curriculum</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{completedCount} of {selectedCourse.lessons.length} Lessons Finished</p>
              </div>
              <div className="text-right">
                <span className="text-base font-bold font-mono text-red-400">{progressPct}%</span>
                <span className="text-[10px] text-zinc-500 block uppercase font-mono">Progress</span>
              </div>
            </div>

            {/* Lessons List matching Screenshot 6 */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {selectedCourse.lessons.map((lesson) => {
                const isCurrent = activeLesson.id === lesson.id;
                const isCompleted = completedLessonsMap[`${selectedCourse.id}-${lesson.id}`];

                return (
                  <div
                    key={lesson.id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isCurrent
                        ? 'bg-red-500/15 border-red-500 text-red-200 shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLessonComplete(lesson.id);
                        }}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-600 hover:border-zinc-500'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold truncate ${isCurrent ? 'text-white' : 'text-zinc-200'}`}>
                          {lesson.title}
                        </p>
                        <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
                          <Clock className="w-2.5 h-2.5" /> {lesson.duration}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isCurrent ? (
                        <div className="w-7 h-7 rounded-lg bg-red-500 flex items-center justify-center text-white shadow-md">
                          <Play className="w-3 h-3 fill-white" />
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-300">
                          <Play className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
