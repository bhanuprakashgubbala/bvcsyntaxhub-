"use client";

import { useState, useEffect } from "react";
import {
  ShieldAlert,
  Users,
  AlertTriangle,
  Clock,
  Printer,
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  FileText,
  Plus,
  RefreshCw,
  Flame,
  Building
} from "lucide-react";

export default function FacultyExamDashboard() {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Exam Form
  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState(60);
  const [newMaxViolations, setNewMaxViolations] = useState(3);
  const [subjects, setSubjects] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [availableProblems, setAvailableProblems] = useState([]);
  const [selectedProblems, setSelectedProblems] = useState([]);

  const loadExams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/exams");
      const data = await res.json();
      if (data.success && data.exams) {
        setExams(data.exams);
        if (data.exams.length > 0 && !selectedExamId) {
          setSelectedExamId(data.exams[0].id);
        }
      }
    } catch (e) {
      console.error("Error loading exams:", e);
    } finally {
      setLoading(false);
    }
  };

  const loadLiveData = async (id) => {
    if (!id) return;
    try {
      setRefreshing(true);
      const res = await fetch(`/api/exams/${id}/live`);
      const data = await res.json();
      if (data.success) {
        setLiveData(data);
      }
    } catch (e) {
      console.error("Error loading live exam feed:", e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      loadLiveData(selectedExamId);
      // Auto-poll live monitoring every 10 seconds
      const interval = setInterval(() => loadLiveData(selectedExamId), 10000);
      return () => clearInterval(interval);
    }
  }, [selectedExamId]);

  // Load subject/section dropdown data for creation modal
  const openCreateModal = async () => {
    setShowCreateModal(true);
    try {
      const res = await fetch("/api/hod/sections");
      const data = await res.json();
      if (data.success) {
        setSubjects(data.subjects || []);
        setSections(data.sections || []);
        if (data.subjects?.[0]) setSelectedSubject(data.subjects[0].id);
        if (data.sections?.[0]) setSelectedSection(data.sections[0].id);
      }
      const probRes = await fetch("/api/learning-hub/content?module=codeArena");
      const probData = await probRes.json();
      if (probData.success && probData.codeArena?.problems) {
        setAvailableProblems(probData.codeArena.problems);
      }
    } catch (e) {
      console.warn("Could not load form options:", e);
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!newTitle || !selectedSubject || !selectedSection) {
      alert("Please fill in Title, Subject, and Section.");
      return;
    }

    try {
      const facultyId = localStorage.getItem("bvcec-user-id") || "";
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          durationMinutes: newDuration,
          maxTabSwitches: newMaxViolations,
          subjectId: selectedSubject,
          sectionId: selectedSection,
          facultyId,
          problemIds: selectedProblems
        })
      });

      const data = await res.json();
      if (data.success) {
        alert("Examination created successfully!");
        setShowCreateModal(false);
        loadExams();
      } else {
        alert(data.error || "Failed to create exam.");
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans">

      {/* Top Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-violet-400">
            Internal & External Lab Examinations
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1 flex items-center gap-3">
            <ShieldAlert className="w-7 h-7 text-rose-400" />
            Live Exam Monitoring & Anti-Cheat Hub
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Real-time proctoring telemetry, tab-switch violation tracking, automatic submission thresholds, and pairwise token-similarity plagiarism checks.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => loadLiveData(selectedExamId)}
            className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Feed</span>
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-violet-600/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Examination</span>
          </button>
        </div>
      </div>

      {/* Exam Selector Pill Bar */}
      {exams.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {exams.map(ex => (
            <button
              key={ex.id}
              onClick={() => setSelectedExamId(ex.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedExamId === ex.id
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <span>{ex.title}</span>
              <span className="text-[10px] opacity-75 font-mono ml-2">({ex.section?.name})</span>
            </button>
          ))}
        </div>
      )}

      {/* Telemetry Stats Grid */}
      {liveData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl text-center">
            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Total Enrolled</span>
            <p className="text-2xl font-bold text-white mt-1">{liveData.totalStudents}</p>
          </div>
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl text-center">
            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Actively Coding</span>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{liveData.activeStudents}</p>
          </div>
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl text-center">
            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Submitted / Completed</span>
            <p className="text-2xl font-bold text-violet-400 mt-1">{liveData.completedStudents}</p>
          </div>
          <div className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl text-center">
            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Plagiarism Flags</span>
            <p className="text-2xl font-bold text-rose-400 mt-1">{liveData.plagiarismFlags?.length || 0}</p>
          </div>
        </div>
      )}

      {/* Plagiarism Analysis Section (Pairs >80% Token Similarity) */}
      {liveData?.plagiarismFlags && liveData.plagiarismFlags.length > 0 && (
        <div className="p-6 bg-rose-950/20 border border-rose-500/40 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 text-rose-300 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-400 animate-pulse" />
            <span>High Risk Plagiarism Flagged (&gt;80% Token Similarity)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveData.plagiarismFlags.map((flag, idx) => (
              <div key={idx} className="p-4 bg-zinc-900/80 border border-rose-500/30 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-rose-400">
                    Similarity: {flag.similarityPercentage}%
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                    {flag.riskLevel} ALERT
                  </span>
                </div>
                <p className="text-xs text-zinc-200">
                  <strong>{flag.studentA.name}</strong> ({flag.studentA.studentId}) and <strong>{flag.studentB.name}</strong> ({flag.studentB.studentId})
                </p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  Matching structure detected in problem submission.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Student Grid */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-violet-400" />
          <span>Real-time Student Telemetry & Proctoring Status</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Registration #</th>
                <th className="py-3 px-4">Exam Status</th>
                <th className="py-3 px-4">Tab Switches</th>
                <th className="py-3 px-4">Fullscreen Exits</th>
                <th className="py-3 px-4">Solved</th>
                <th className="py-3 px-4">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {liveData?.students?.map(s => (
                <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4 font-bold text-white font-sans">{s.name}</td>
                  <td className="py-3 px-4 text-zinc-400">{s.studentId}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      s.isAutoSubmitted ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                      s.sessionStatus === 'IN_PROGRESS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                      s.sessionStatus === 'SUBMITTED' ? 'bg-violet-500/20 text-violet-300' :
                      'bg-zinc-800 text-zinc-500'
                    }`}>
                      {s.sessionStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={s.tabSwitchCount > 0 ? 'text-rose-400 font-bold' : 'text-zinc-400'}>
                      {s.tabSwitchCount} / {liveData.exam.maxTabSwitches}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-zinc-400">{s.fullscreenExitCount}</td>
                  <td className="py-3 px-4 text-emerald-400 font-bold">{s.problemsSolved}</td>
                  <td className="py-3 px-4 text-amber-400 font-bold">{s.score} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Schedule New Proctored Exam</h3>

            <form onSubmit={handleCreateExam} className="space-y-4 text-xs font-sans">
              <div>
                <label className="text-zinc-400 block mb-1">Exam Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Internal Lab Exam 1 - Advanced Data Structures"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-zinc-400 block mb-1">Subject</label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none"
                  >
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Section</label>
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none"
                  >
                    {sections.map(sec => (
                      <option key={sec.id} value={sec.id}>{sec.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-zinc-400 block mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1">Max Tab Switch Violations</label>
                  <input
                    type="number"
                    value={newMaxViolations}
                    onChange={(e) => setNewMaxViolations(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
              </div>

              {availableProblems.length > 0 && (
                <div>
                  <label className="text-zinc-400 block mb-1.5">Problems Included (Optional)</label>
                  <div className="max-h-32 overflow-y-auto bg-zinc-950 border border-zinc-800 rounded-xl p-2 space-y-1">
                    {availableProblems.map(prob => {
                      const checked = selectedProblems.includes(prob.id);
                      return (
                        <label key={prob.id} className="flex items-center gap-2 px-2 py-1 rounded hover:bg-zinc-900 cursor-pointer text-zinc-200">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setSelectedProblems(prev =>
                                e.target.checked
                                  ? [...prev, prob.id]
                                  : prev.filter(id => id !== prob.id)
                              );
                            }}
                          />
                          <span className="truncate flex-1">{prob.title}</span>
                          <span className="text-[10px] font-mono text-zinc-500">{prob.points} pts</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl"
                >
                  Create & Launch Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
