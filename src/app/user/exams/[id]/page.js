"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Editor from "@monaco-editor/react";
import {
  ShieldAlert,
  Clock,
  AlertTriangle,
  Play,
  Send,
  Maximize2,
  Lock,
  CheckCircle2,
  XCircle,
  FileText,
  Terminal,
  Award,
  ChevronRight
} from "lucide-react";

export default function StudentExamPage() {
  const params = useParams();
  const examId = params?.id;
  const router = useRouter();

  const [exam, setExam] = useState(null);
  const [problems, setProblems] = useState([]);
  const [selectedProblemIndex, setSelectedProblemIndex] = useState(0);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3600);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [maxSwitches, setMaxSwitches] = useState(3);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testResults, setTestResults] = useState(null);

  const editorRef = useRef(null);
  const lastTabViolationRef = useRef(0);

  // 1. Fetch Exam & Problem Data
  useEffect(() => {
    if (!examId) return;

    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : '';

    fetch(`/api/exams/${examId}?studentId=${studentId || ''}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.exam) {
          setExam(data.exam);
          setProblems(data.problems || []);
          setMaxSwitches(data.exam.maxTabSwitches || 3);
          setSecondsRemaining((data.exam.durationMinutes || 60) * 60);

          if (data.session) {
            setTabSwitches(data.session.tabSwitchCount || 0);
            if (data.session.status === 'AUTO_SUBMITTED' || data.session.status === 'SUBMITTED') {
              setIsSubmitted(true);
            }
          }
        }
      })
      .catch(err => console.error("Error loading exam:", err))
      .finally(() => setLoading(false));
  }, [examId]);

  // 2. Fullscreen Change & Tab Switch Detection (Proctoring)
  useEffect(() => {
    if (isSubmitted || isDisqualified) return;

    const handleTabSwitch = () => {
      const now = Date.now();
      if (now - lastTabViolationRef.current < 1000) return;
      lastTabViolationRef.current = now;
      logViolation("TAB_SWITCH");
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleTabSwitch();
      }
    };

    const handleWindowBlur = () => {
      handleTabSwitch();
    };

    const handleFullscreenChange = () => {
      const full = Boolean(document.fullscreenElement);
      setIsFullscreen(full);
      if (!full) {
        logViolation("FULLSCREEN_EXIT");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [examId, isSubmitted, isDisqualified]);

  // 3. Countdown Timer (single stable interval)
  useEffect(() => {
    if (loading || isSubmitted || isDisqualified) return;

    const timer = setInterval(() => {
      setSecondsRemaining(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isSubmitted, isDisqualified]);

  useEffect(() => {
    if (!loading && secondsRemaining === 0 && !isSubmitted) {
      handleFinalSubmit("TIME_EXPIRED");
    }
  }, [loading, secondsRemaining, isSubmitted]);

  // Request Fullscreen
  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    }
  };

  // Log Violation to Backend
  const logViolation = async (type) => {
    if (isSubmitted || isDisqualified) return;
    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : '';

    try {
      const res = await fetch(`/api/exams/${examId}/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, action: type })
      });
      const data = await res.json();
      if (data.success) {
        setTabSwitches(data.session.tabSwitchCount);
        if (data.isAutoSubmitted) {
          setIsDisqualified(true);
          setIsSubmitted(true);
          alert("Maximum security violation threshold reached. Your exam has been automatically submitted.");
        }
      }
    } catch (e) {
      console.warn("Could not log violation:", e);
    }
  };

  // Run Code
  const handleRun = async () => {
    const curProb = problems[selectedProblemIndex];
    if (!curProb) return;

    setIsRunning(true);
    setOutput("Executing solution in secure sandbox...");
    try {
      const res = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          code,
          server: "default"
        })
      });
      const data = await res.json();
      setOutput(data.output || data.run?.output || data.error || "No output.");
    } catch (err) {
      setOutput("Execution error: " + err.message);
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Current Problem
  const handleGradeProblem = async () => {
    const curProb = problems[selectedProblemIndex];
    if (!curProb) return;

    setIsSubmitting(true);
    try {
      const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : '';
      const res = await fetch(`/api/problems/${curProb.id}/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: studentId,
          language,
          code,
          server: "default"
        })
      });
      const data = await res.json();
      setTestResults(data);
      setOutput(`Verdict: ${data.status}\nPassed: ${data.passedTestCases} / ${data.totalTestCases} Test cases (${data.passPercentage}%)\nTime: ${data.executionTimeMs}ms`);
    } catch (err) {
      setOutput("Grading failed: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Whole Exam
  const handleFinalSubmit = async (reason = "STUDENT_SUBMIT") => {
    setIsSubmitted(true);
    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : '';
    await fetch(`/api/exams/${examId}/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, action: "SUBMIT" })
    });
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07080B] flex items-center justify-center text-zinc-400 font-mono text-sm">
        Initializing Secure Examination Environment...
      </div>
    );
  }

  const currentProblem = problems[selectedProblemIndex];

  return (
    <div className="min-h-screen bg-[#07080B] text-zinc-100 flex flex-col font-sans select-none">

      {/* Fullscreen Alert Warning Overlay */}
      {!isFullscreen && !isSubmitted && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-zinc-900 border border-amber-500/40 p-8 rounded-3xl space-y-4 shadow-2xl">
            <ShieldAlert className="w-16 h-16 text-amber-400 mx-auto animate-pulse" />
            <h2 className="text-xl font-bold text-white">Full-Screen Lock Required</h2>
            <p className="text-xs text-zinc-300 leading-relaxed">
              This is a proctored examination. You must enter fullscreen mode to proceed. Exiting fullscreen or switching tabs is logged and will lead to automatic submission.
            </p>
            <button
              onClick={enterFullscreen}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              Enter Fullscreen & Begin Exam
            </button>
          </div>
        </div>
      )}

      {/* Submitted Screen */}
      {isSubmitted && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-3xl space-y-4 shadow-2xl">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
            <h2 className="text-2xl font-bold text-white">Examination Submitted</h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Your exam session has concluded and your solutions have been locked for faculty evaluation and plagiarism review.
            </p>
            <button
              onClick={() => router.push("/user")}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Return to Student Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Top Proctored Exam Header */}
      <header className="h-14 bg-zinc-950 border-b border-zinc-800 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-bold text-white tracking-wide uppercase font-mono">
              PROCTORED EXAM: {exam?.title}
            </span>
          </div>
          <span className="text-xs text-zinc-400 font-mono hidden md:inline">
            ({exam?.subject?.name || 'Computer Science'})
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Violations Counter */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold border ${
            tabSwitches > 0 ? 'bg-rose-500/15 text-rose-300 border-rose-500/30' : 'bg-zinc-900 text-zinc-400 border-zinc-800'
          }`}>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Tab Violations: {tabSwitches} / {maxSwitches}</span>
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-violet-500/15 border border-violet-500/30 rounded-xl text-xs font-mono font-bold text-violet-300">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>

          {/* Submit Exam */}
          <button
            onClick={() => {
              if (confirm("Are you sure you want to finish and submit your entire exam?")) {
                handleFinalSubmit("USER_FINISH");
              }
            }}
            className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            End Exam
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Problem Questions & Test Case Console */}
        <div className="w-[45%] border-r border-zinc-800 flex flex-col bg-zinc-950">
          {/* Problem Selector Bar */}
          <div className="flex bg-zinc-900/60 border-b border-zinc-800 p-2 gap-2 overflow-x-auto">
            {problems.map((prob, idx) => (
              <button
                key={prob.id}
                onClick={() => setSelectedProblemIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  selectedProblemIndex === idx
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                <span>Problem {idx + 1}</span>
                <span className="text-[10px] opacity-75 font-mono">({prob.points} pts)</span>
              </button>
            ))}
          </div>

          {/* Problem Content & Test Cases */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {currentProblem ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{currentProblem.title}</h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
                    {currentProblem.difficulty || 'Exam Question'} • {currentProblem.points} Marks
                  </span>
                </div>

                <div className="prose prose-invert max-w-none text-xs text-zinc-300 leading-relaxed font-sans whitespace-pre-line">
                  {currentProblem.description}
                </div>

                {/* Visible Test Case Benchmarks */}
                {currentProblem.testCaseList && currentProblem.testCaseList.length > 0 && (
                  <div className="pt-4 border-t border-zinc-800 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono">
                      Sample Test Cases:
                    </h4>
                    {currentProblem.testCaseList.map((tc, i) => (
                      <div key={tc.id || i} className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1.5 text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-zinc-500 font-bold block">Input:</span>
                          <span className="text-zinc-300">{tc.input}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-zinc-500 font-bold block">Expected:</span>
                          <span className="text-emerald-300">{tc.expectedOutput}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-zinc-500 text-xs font-mono">Select a problem to view instructions.</div>
            )}
          </div>

          {/* Output / Diagnostics Console */}
          <div className="h-44 border-t border-zinc-800 bg-zinc-900/90 p-3 flex flex-col font-mono text-xs">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
              Secure Execution Terminal:
            </span>
            <div className="flex-1 overflow-y-auto bg-black p-3 rounded-lg border border-zinc-800 text-zinc-300 whitespace-pre-wrap">
              {output || "Output will appear here after clicking Run."}
            </div>
          </div>
        </div>

        {/* Right: Anti-Cheating Monaco Code Editor (No copy/paste) */}
        <div className="flex-1 flex flex-col bg-[#121217]">
          {/* Editor Header Bar */}
          <div className="h-11 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between px-4">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Clipboard Disabled (Copy/Paste Protected)</span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg px-2.5 py-1 text-xs outline-none cursor-pointer"
              >
                <option value="python">Python 3</option>
                <option value="java">Java (JDK)</option>
                <option value="c">C (GCC)</option>
                <option value="cpp">C++ (G++)</option>
              </select>

              <button
                onClick={handleRun}
                disabled={isRunning}
                className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                <span>Run</span>
              </button>

              <button
                onClick={handleGradeProblem}
                disabled={isSubmitting}
                className="px-4 py-1 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Solution</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor Container */}
          <div
            className="flex-1 relative"
            onPaste={(e) => {
              e.preventDefault();
              alert("⚠️ Security Restriction: Paste is strictly disabled in Exam Mode.");
            }}
            onCopy={(e) => {
              e.preventDefault();
              alert("⚠️ Security Restriction: Copy is strictly disabled in Exam Mode.");
            }}
          >
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                contextmenu: false // Disable right-click context menu in exams
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
