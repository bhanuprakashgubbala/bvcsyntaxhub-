'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Layers, 
  FileText, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  Users, 
  ArrowUpRight,
  BookOpen,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Award,
  Target,
  Swords,
  Keyboard,
  Headphones,
  Sparkles
} from 'lucide-react';

export default function FacultyDashboardPage() {
  const [allocations, setAllocations] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [observations, setObservations] = useState([]);
  const [learningHubData, setLearningHubData] = useState(null);
  const [activeLearningTab, setActiveLearningTab] = useState('drills');
  const [loading, setLoading] = useState(true);
  const [facultyProfile, setFacultyProfile] = useState({
    name: 'Faculty Member',
    employeeId: '',
    email: '',
    phone: '',
    department: 'Computer Science & Engineering',
    designation: 'Assistant Professor'
  });

  useEffect(() => {
    const name = localStorage.getItem('bvcec-user-name') || 'Faculty Member';
    const email = localStorage.getItem('bvcec-user-email') || '';
    const id = localStorage.getItem('bvcec-user-id');
    const empId = localStorage.getItem('nextgen-user-studentid') || '';

    setFacultyProfile(prev => ({
      ...prev,
      name,
      email,
      employeeId: empId
    }));

    async function loadData() {
      try {
        setLoading(true);

        // Fetch user profile
        if (id) {
          fetch(`/api/user/me?userId=${id}`)
            .then(res => res.ok ? res.json() : null)
            .then(data => {
              if (data?.success && data.user) {
                const u = data.user;
                setFacultyProfile({
                  name: u.fullName || name,
                  employeeId: u.employeeId || empId || 'FAC-CSE-101',
                  email: u.email || email,
                  phone: u.phone || '9848011221',
                  department: u.department || 'Computer Science & Engineering',
                  designation: u.designation || 'Assistant Professor'
                });
              }
            })
            .catch(() => {});
        }

        const [allocRes, tasksRes, obsRes] = await Promise.all([
          fetch(`/api/faculty/allocations?facultyId=${id || ''}`),
          fetch(`/api/faculty/tasks?facultyId=${id || ''}`),
          fetch(`/api/faculty/observations?facultyId=${id || ''}`)
        ]);

        const [allocJson, tasksJson, obsJson] = await Promise.all([
          allocRes.json(),
          tasksRes.json(),
          obsRes.json()
        ]);

        if (allocJson.success) setAllocations(allocJson.allocations || []);
        if (tasksJson.success) setTasks(tasksJson.tasks || []);
        if (obsJson.success) setObservations(obsJson.observations || []);
        fetch('/api/learning-hub/content').then(r => r.json()).then(d => { if (d?.success) setLearningHubData(d); }).catch(() => {});
      } catch (err) {
        console.error('Error loading faculty dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const pendingObs = observations.filter(o => o.status !== 'EVALUATED').length;
  const evaluatedObs = observations.filter(o => o.status === 'EVALUATED').length;
  const activeTasks = tasks.filter(t => t.computedStatus === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/70 via-zinc-900 to-violet-950/50 border border-indigo-500/20 p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Department of CSE • Faculty Portal
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {facultyProfile.name}
            </h2>
            <p className="text-sm text-zinc-300 max-w-2xl">
              You have access to your HOD-allocated subjects and sections. Create coding tasks, review live compiler runs, and grade digital laboratory observations.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/faculty/tasks"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs md:text-sm shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Lab Task</span>
            </Link>
            <Link
              href="/faculty/observations"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800/90 hover:bg-zinc-700/90 text-zinc-200 font-medium text-xs md:text-sm border border-zinc-700 transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Evaluate Observations</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Official Faculty Profile Card */}
      <div className="bg-[#13131c] rounded-2xl border border-zinc-800 p-6 relative overflow-hidden shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                Official Faculty Profile
              </span>
              <span className="text-xs text-zinc-500">•</span>
              <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                <Lock className="w-3 h-3 text-zinc-500" /> Managed by Department HOD (Read-Only)
              </span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              {facultyProfile.name}
            </h3>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-indigo-950/60 text-indigo-300 border border-indigo-500/40">
            {facultyProfile.designation}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 text-xs">
          {/* 1. Employee ID */}
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <p className="text-[11px] text-zinc-400 font-mono mb-1">Employee ID</p>
            <p className="font-bold text-indigo-400 font-mono text-sm tracking-wider">{facultyProfile.employeeId || '—'}</p>
          </div>

          {/* 2. College Email */}
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <p className="text-[11px] text-zinc-400 font-mono mb-1">College Email</p>
            <p className="font-semibold text-zinc-200 truncate font-mono text-xs" title={facultyProfile.email}>{facultyProfile.email || '—'}</p>
          </div>

          {/* 3. Phone Number */}
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <p className="text-[11px] text-zinc-400 font-mono mb-1">Registered Phone</p>
            <p className="font-semibold text-zinc-200 font-mono text-xs">{facultyProfile.phone || '—'}</p>
          </div>

          {/* 4. Department */}
          <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
            <p className="text-[11px] text-zinc-400 font-mono mb-1">Department</p>
            <p className="font-semibold text-zinc-200 truncate text-xs" title={facultyProfile.department}>{facultyProfile.department}</p>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#13131c] border border-zinc-800">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Assigned Sections</span>
          <div className="text-3xl font-black text-white mt-1">{allocations.length}</div>
          <p className="text-xs text-indigo-400 mt-1">HOD Allocations</p>
        </div>

        <div className="p-5 rounded-xl bg-[#13131c] border border-zinc-800">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Active Lab Tasks</span>
          <div className="text-3xl font-black text-emerald-400 mt-1">{activeTasks}</div>
          <p className="text-xs text-zinc-500 mt-1">Currently open for submissions</p>
        </div>

        <div className="p-5 rounded-xl bg-[#13131c] border border-zinc-800">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Pending Evaluation</span>
          <div className="text-3xl font-black text-amber-400 mt-1">{pendingObs}</div>
          <p className="text-xs text-zinc-500 mt-1">Submissions awaiting grading</p>
        </div>

        <div className="p-5 rounded-xl bg-[#13131c] border border-zinc-800">
          <span className="text-xs text-zinc-400 uppercase font-semibold">Evaluated Observations</span>
          <div className="text-3xl font-black text-violet-400 mt-1">{evaluatedObs}</div>
          <p className="text-xs text-zinc-500 mt-1">Observations completed</p>
        </div>
      </div>

      {/* Recent Student Observation Submissions Section */}
      <div className="rounded-xl bg-[#13131c] border border-zinc-800/80 overflow-hidden shadow-lg">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              Recent Student Observation Submissions
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Live submission feed delivered directly to your faculty evaluation desk.
            </p>
          </div>
          <Link href="/faculty/observations" className="text-xs font-semibold text-indigo-400 flex items-center gap-1 hover:underline">
            <span>Manage All ({observations.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-5">
          {observations.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-sm">
              No digital laboratory observations submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {observations.slice(0, 5).map((obs) => (
                <div key={obs.id} className="p-4 rounded-xl bg-[#181824] border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-zinc-700 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-xs shrink-0 mt-0.5">
                      #{obs.task?.experimentNumber || obs.experimentNumber || 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-100 text-sm">{obs.student?.fullName || 'Student'}</span>
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          {obs.student?.rollNumber || 'N/A'}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          obs.status === 'SUBMITTED_FOR_EVALUATION' || obs.status === 'RESUBMITTED'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : obs.status === 'APPROVED'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}>
                          {obs.status === 'SUBMITTED_FOR_EVALUATION' ? 'Pending Faculty Review' : obs.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 font-medium">
                        {obs.task?.title || obs.experimentName || 'Lab Experiment'}
                      </p>
                      <div className="text-[11px] text-zinc-500 flex items-center gap-3 mt-1">
                        <span>Submitted: {obs.submittedAt ? new Date(obs.submittedAt).toLocaleDateString() : obs.date || 'Recent'}</span>
                        {obs.aiRecommendedMarks !== null && obs.aiRecommendedMarks !== undefined && (
                          <span className="text-indigo-400 font-semibold font-mono">AI Recommended Score: {obs.aiRecommendedMarks}/10</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/faculty/observations?observationId=${obs.id}`}
                    className="shrink-0 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors flex items-center gap-1.5 shadow"
                  >
                    <span>Evaluate Observation</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Allocated Classes List */}
      <div className="rounded-xl bg-[#13131c] border border-zinc-800/80 overflow-hidden shadow-lg">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              My HOD-Assigned Subjects & Sections
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Strict access rule: You can only create tasks and review students for these assigned combinations.
            </p>
          </div>
          <Link href="/faculty/allocations" className="text-xs font-semibold text-indigo-400 flex items-center gap-1 hover:underline">
            <span>View Students</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {allocations.length === 0 ? (
            <div className="col-span-full py-8 text-center text-zinc-500 text-sm">
              No subjects allocated by HOD yet.
            </div>
          ) : (
            allocations.map((alloc) => (
              <div key={alloc.id} className="p-4 rounded-xl bg-[#181824] border border-zinc-700/60 hover:border-indigo-500/40 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {alloc.section?.name}
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">{alloc.academicYear}</span>
                </div>
                <h4 className="text-base font-bold text-white">{alloc.subject?.name}</h4>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">Code: {alloc.subject?.code}</p>
                <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Class Strength:</span>
                  <span className="font-bold text-white font-mono">{alloc.section?._count?.students || 0} Students</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Student Learning, Practice & Code Arena Oversight */}
      <div className="rounded-xl bg-[#13131c] border border-zinc-800/80 overflow-hidden shadow-lg space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-violet-400" />
              Student Learning & Practice Arena Oversight
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Monitor class participation, drill attempts, Code Arena progress, typing test metrics, and LSRW training.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveLearningTab('drills')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeLearningTab === 'drills' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              Practice Drills
            </button>
            <button
              onClick={() => setActiveLearningTab('codearena')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeLearningTab === 'codearena' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              Code Arena
            </button>
            <button
              onClick={() => setActiveLearningTab('typing')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeLearningTab === 'typing' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              Typing Speed
            </button>
          </div>
        </div>

        {/* Tab 1: Practice Drills */}
        {activeLearningTab === 'drills' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(learningHubData?.practiceArena?.activities || []).map(act => (
              <div key={act.id} className="p-4 rounded-xl bg-[#181824] border border-zinc-800 space-y-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                  {act.category}
                </span>
                <h4 className="text-sm font-bold text-white">{act.title}</h4>
                <p className="text-xs text-zinc-400">{act.questions?.length || 0} Questions • Auto-evaluated</p>
                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                  <span>Class Ready</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Code Arena */}
        {activeLearningTab === 'codearena' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#181824] border border-zinc-800 text-center">
                <p className="text-xs text-zinc-400">Total Problems</p>
                <p className="text-2xl font-bold text-white mt-1">{learningHubData?.codeArena?.problems?.length || 0}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#181824] border border-zinc-800 text-center">
                <p className="text-xs text-zinc-400">Active Categories</p>
                <p className="text-2xl font-bold text-violet-400 mt-1">{learningHubData?.codeArena?.categories?.length || 0}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#181824] border border-zinc-800 text-center">
                <p className="text-xs text-zinc-400">Evaluation Engine</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">Universal Judge</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Typing */}
        {activeLearningTab === 'typing' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(learningHubData?.typingTests?.tests || []).map(tt => (
              <div key={tt.id} className="p-4 rounded-xl bg-[#181824] border border-zinc-800 space-y-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-mono">
                  {tt.language} • {tt.duration}s
                </span>
                <h4 className="text-sm font-bold text-white">{tt.title}</h4>
                <p className="text-xs text-zinc-400 truncate font-mono">{tt.passage?.slice(0, 50)}...</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

