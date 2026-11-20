"use client";

import { useState, useEffect } from "react";
import { 
  Target, 
  ArrowLeft, 
  Code2, 
  Database, 
  Laptop, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  Flame, 
  Award,
  ChevronRight,
  RotateCcw,
  Sparkles,
  X,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { Youtube } from "@/components/YoutubeIcon";

const ICON_MAP = {
  Database: Database,
  Code2: Code2,
  Laptop: Laptop,
  Shield: Shield
};

export default function PracticePage() {
  const [topics, setTopics] = useState([]);
  const [categories, setCategories] = useState(["All Topics"]);
  const [selectedCategory, setSelectedCategory] = useState("All Topics");
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [activeVideoTopic, setActiveVideoTopic] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [drillAnswers, setDrillAnswers] = useState([]);

  // Load dynamic content from API
  const loadPracticeContent = async () => {
    try {
      setLoading(true);
      const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '') : '';
      const branch = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-branch') || '') : '';
      const section = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-section') || '') : '';

      const res = await fetch(`/api/learning-hub/content?module=practiceArena&studentId=${encodeURIComponent(studentId)}&branch=${encodeURIComponent(branch)}&section=${encodeURIComponent(section)}`);
      const data = await res.json();

      if (data.success && data.practiceArena?.activities) {
        setTopics(data.practiceArena.activities);
        if (data.practiceArena.categories?.length) {
          setCategories(["All Topics", ...data.practiceArena.categories]);
        }
      }
    } catch (err) {
      console.error('Failed to load practice activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPracticeContent();
  }, []);

  const activeTopic = topics.find(t => t.id === selectedTopic);
  const questions = activeTopic?.questions || [];
  const currentQ = questions[currentQIndex];

  const handleSelectAnswer = (idx) => {
    if (showAnswer || !currentQ) return;
    setSelectedOpt(idx);
    setShowAnswer(true);

    const isCorrect = idx === currentQ.correct;
    setDrillAnswers(prev => [...prev, { qIndex: currentQIndex, selected: idx, correct: isCorrect }]);

    if (isCorrect) {
      setStreak(s => s + 1);
      setScore(sc => sc + 10);
    } else {
      setStreak(0);
    }
  };

  const handleNext = async () => {
    setSelectedOpt(null);
    setShowAnswer(false);
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(i => i + 1);
    } else {
      // Completed topic drill: submit progress
      const studentId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id');
      if (studentId && activeTopic) {
        try {
          await fetch('/api/learning-hub/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: studentId,
              type: 'drill_attempt',
              data: {
                activityId: activeTopic.id,
                score: score,
                totalQuestions: questions.length,
                answers: drillAnswers
              }
            })
          });
        } catch (e) {
          console.warn('Drill progress record error:', e);
        }
      }
      alert(`🎉 Practice Drill Completed!\nFinal Score: ${score} points\nWell done on sharpening your technical skills!`);
      setCurrentQIndex(0);
      setSelectedTopic(null);
      setDrillAnswers([]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header matching Screenshot 2 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/user" className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
                <Target className="w-5 h-5" />
              </div>
              <span>Practice Arenas</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Rapid-fire topic drills to sharpen interview readiness.</p>
          </div>
        </div>

        {/* Streak HUD matching Screenshot 2 */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-mono font-bold text-amber-400 shadow-sm">
            <Flame className="w-4 h-4 fill-amber-400/20" /> Streak: {streak}
          </div>
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-mono font-bold text-emerald-400 shadow-sm">
            <Award className="w-4 h-4" /> Score: {score}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <RefreshCw className="w-8 h-8 text-violet-500 animate-spin" />
          <p className="text-xs text-zinc-400">Loading topic drills...</p>
        </div>
      ) : !selectedTopic ? (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-violet-600 text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Topic Selection Grid matching Screenshot 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {topics
              .filter(topic => selectedCategory === "All Topics" || topic.category === selectedCategory)
              .map((topic) => {
            const Icon = ICON_MAP[topic.iconType] || Database;
            return (
              <div
                key={topic.id}
                onClick={() => {
                  setSelectedTopic(topic.id);
                  setCurrentQIndex(0);
                  setSelectedOpt(null);
                  setShowAnswer(false);
                  setDrillAnswers([]);
                }}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-violet-500 hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4 group-hover:scale-105 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-zinc-50 text-base mb-1">{topic.title}</h3>
                  <p className="text-xs text-zinc-400">{topic.questions?.length || 0} Challenges Available</p>
                </div>

                <div className="space-y-3 mt-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveVideoTopic(topic);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-colors"
                  >
                    <Youtube className="w-4 h-4 text-red-500" />
                    <span>Watch Video Guide</span>
                  </button>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-violet-400 font-semibold group-hover:text-violet-300">
                    <span>Start Practice Drill</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      ) : (
        /* Active Practice Drill Session */
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedTopic(null)}
                className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Change Topic
              </button>
              <span className="text-zinc-600">•</span>
              <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">{activeTopic?.title}</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveVideoTopic(activeTopic)}
                className="flex items-center gap-1.5 px-3 py-1 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                <Youtube className="w-3.5 h-3.5 text-red-500" />
                <span>Video Tutorial</span>
              </button>
              <span className="text-xs font-mono text-zinc-500">
                Question {currentQIndex + 1} of {questions.length}
              </span>
            </div>
          </div>

          {currentQ ? (
            <>
              <h2 className="text-lg md:text-xl font-bold text-zinc-50 leading-relaxed">
                {currentQ.q}
              </h2>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  let style = "bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900";
                  if (showAnswer) {
                    if (idx === currentQ.correct) {
                      style = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold";
                    } else if (idx === selectedOpt) {
                      style = "bg-rose-500/20 border-rose-500 text-rose-300 line-through";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={showAnswer}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full p-4 rounded-xl border text-sm text-left transition-all cursor-pointer flex items-center justify-between ${style}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xs font-bold font-mono text-zinc-400">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {showAnswer && idx === currentQ.correct && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {showAnswer && idx === selectedOpt && idx !== currentQ.correct && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {showAnswer && currentQ.explanation && (
                <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs text-zinc-300 leading-relaxed flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-violet-300">Explanation: </strong> {currentQ.explanation}
                  </div>
                </div>
              )}

              {showAnswer && (
                <div className="flex justify-end pt-4 border-t border-zinc-800">
                  <button
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] cursor-pointer"
                  >
                    {currentQIndex < questions.length - 1 ? "Next Challenge" : "Complete Topic Drill"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="p-8 text-center text-zinc-500">
              No questions found in this drill.
            </div>
          )}
        </div>
      )}

      {/* Embedded YouTube Video Lecture Modal */}
      {activeVideoTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-4xl bg-zinc-900 border border-zinc-700 rounded-3xl p-6 relative shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Youtube className="w-5 h-5 text-red-500" />
                <h3 className="font-bold text-zinc-50 text-base">
                  {activeVideoTopic.title}: {activeVideoTopic.videoTitle || 'Lecture Guide'}
                </h3>
              </div>
              <button
                onClick={() => setActiveVideoTopic(null)}
                className="text-zinc-400 hover:text-white cursor-pointer p-1.5 rounded-lg bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full bg-black rounded-2xl overflow-hidden aspect-video border border-zinc-800 shadow-xl">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${activeVideoTopic.youtubeId}?autoplay=1&rel=0`}
                title={`${activeVideoTopic.title} Video Guide`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="flex items-center justify-between text-xs text-zinc-400 pt-2">
              <span>Master the theoretical fundamentals before testing your interview readiness.</span>
              <button
                onClick={() => setActiveVideoTopic(null)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl font-semibold cursor-pointer"
              >
                Close Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
