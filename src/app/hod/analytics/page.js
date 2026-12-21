'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, Users, Layers, RefreshCw, ArrowLeft } from 'lucide-react';

export default function HodAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hod/analytics', { cache: 'no-store' });
      const json = await res.json();
      if (json.success) setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/hod" className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Overview
          </Link>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-violet-400" />
              Department Performance Analysis
            </h2>
            <p className="text-xs text-zinc-400">All figures are computed directly from live database records.</p>
          </div>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:bg-zinc-800 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-sm text-zinc-400">Loading analytics...</div>
      ) : !data ? (
        <div className="p-12 text-center text-sm text-rose-400">Failed to load analytics.</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Sections', value: data.totals.totalSections },
              { label: 'Labs', value: data.totals.totalLabs },
              { label: 'Faculty', value: data.totals.totalFaculty },
              { label: 'Students', value: data.totals.totalStudents },
              { label: 'Tasks', value: data.totals.totalTasks },
              { label: 'Submissions', value: data.totals.totalSubmissions },
            ].map(item => (
              <div key={item.label} className="p-4 rounded-xl bg-[#13131c] border border-zinc-800/80">
                <p className="text-[10px] uppercase font-semibold text-zinc-500">{item.label}</p>
                <p className="text-2xl font-black text-white mt-1">{item.value}</p>
              </div>
            ))}
          </div>

          {/* Faculty Analysis */}
          <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Faculty Analysis</h3>
            </div>
            {data.facultyAnalysis.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500">No faculty data available yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950/60 text-zinc-400 uppercase border-b border-zinc-800">
                    <tr>
                      <th className="px-4 py-3">Faculty</th>
                      <th className="px-4 py-3">Sections / Labs</th>
                      <th className="px-4 py-3 text-center">Students</th>
                      <th className="px-4 py-3 text-center">Tasks</th>
                      <th className="px-4 py-3 text-center">Submissions</th>
                      <th className="px-4 py-3 text-center">Completed</th>
                      <th className="px-4 py-3 text-center">Participants</th>
                      <th className="px-4 py-3 text-center">Avg Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {data.facultyAnalysis.map(f => (
                      <tr key={f.id}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-white">{f.fullName}</p>
                          <p className="text-[11px] font-mono text-indigo-300">{f.employeeId}</p>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          <p>{f.assignedSections.join(', ') || 'None'}</p>
                          <p className="text-[11px] text-zinc-500">{f.assignedLabs.join(', ') || 'No labs'}</p>
                        </td>
                        <td className="px-4 py-3 text-center font-mono">{f.assignedStudents}</td>
                        <td className="px-4 py-3 text-center font-mono">{f.tasksCreated}</td>
                        <td className="px-4 py-3 text-center font-mono">{f.submissionsCount}</td>
                        <td className="px-4 py-3 text-center font-mono text-emerald-300">{f.completedCount}</td>
                        <td className="px-4 py-3 text-center font-mono">{f.studentParticipation}</td>
                        <td className="px-4 py-3 text-center font-mono text-violet-300">{f.averageMarks !== null ? f.averageMarks : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Class Analysis */}
          <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Class / Section Analysis</h3>
            </div>
            {data.classAnalysis.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500">No class/section data available yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950/60 text-zinc-400 uppercase border-b border-zinc-800">
                    <tr>
                      <th className="px-4 py-3">Section</th>
                      <th className="px-4 py-3">Labs</th>
                      <th className="px-4 py-3">Faculty Assigned</th>
                      <th className="px-4 py-3 text-center">Students</th>
                      <th className="px-4 py-3 text-center">Tasks</th>
                      <th className="px-4 py-3 text-center">Completed</th>
                      <th className="px-4 py-3 text-center">Pending</th>
                      <th className="px-4 py-3 text-center">Avg Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {data.classAnalysis.map(c => (
                      <tr key={c.id}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-white">{c.name}</p>
                          <p className="text-[11px] text-zinc-500">{c.semester}</p>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">{c.labs.map(l => l.name).join(', ') || 'None'}</td>
                        <td className="px-4 py-3 text-zinc-300">{c.facultyAssigned.map(f => f.fullName).join(', ') || 'Unassigned'}</td>
                        <td className="px-4 py-3 text-center font-mono">{c.studentCount}/{c.capacity}</td>
                        <td className="px-4 py-3 text-center font-mono">{c.tasksCount}</td>
                        <td className="px-4 py-3 text-center font-mono text-emerald-300">{c.completedSubmissions}</td>
                        <td className="px-4 py-3 text-center font-mono text-amber-300">{c.pendingSubmissions}</td>
                        <td className="px-4 py-3 text-center font-mono text-violet-300">{c.averageMarks !== null ? c.averageMarks : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
