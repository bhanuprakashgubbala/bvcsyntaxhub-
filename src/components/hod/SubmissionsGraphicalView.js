'use client';

import { useState, useMemo } from 'react';
import { Trophy, Users, Layers, BookOpen, BarChart3 } from 'lucide-react';

const METRICS = [
  { key: 'totalSubmissions', label: 'Submissions', color: 'from-violet-600 to-indigo-500' },
  { key: 'approvedCount', label: 'Approved', color: 'from-emerald-600 to-teal-500' },
  { key: 'completionRate', label: 'Completion %', color: 'from-sky-600 to-cyan-500' },
  { key: 'averageMarksNumeric', label: 'Avg Marks', color: 'from-amber-600 to-orange-500' },
];

function rankBadge(idx) {
  if (idx === 0) return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
  if (idx === 1) return 'bg-zinc-300/15 text-zinc-200 border-zinc-400/40';
  if (idx === 2) return 'bg-orange-700/20 text-orange-300 border-orange-500/40';
  return 'bg-zinc-900 text-zinc-400 border-zinc-800';
}

function LeaderboardChart({ title, icon: Icon, iconColor, rows, nameKey, subKey, metric, barGradient }) {
  const sorted = useMemo(() => {
    return [...(rows || [])].sort((a, b) => {
      const av = metric === 'averageMarksNumeric' ? (a[metric] ?? -1) : (a[metric] ?? 0);
      const bv = metric === 'averageMarksNumeric' ? (b[metric] ?? -1) : (b[metric] ?? 0);
      if (bv !== av) return bv - av;
      return (b.totalSubmissions || 0) - (a.totalSubmissions || 0);
    });
  }, [rows, metric]);

  const maxValue = useMemo(() => {
    if (metric === 'completionRate') return 100;
    const vals = sorted.map(r => (metric === 'averageMarksNumeric' ? (r[metric] ?? 0) : (r[metric] ?? 0)));
    return Math.max(1, ...vals);
  }, [sorted, metric]);

  const formatVal = (row) => {
    if (metric === 'completionRate') return `${row.completionRate ?? 0}%`;
    if (metric === 'averageMarksNumeric') return row.averageMarks ?? 'N/A';
    return row[metric] ?? 0;
  };

  return (
    <div className="rounded-2xl bg-[#13131c] border border-zinc-800 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
        <h3 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
          <Icon className={`w-4 h-4 ${iconColor}`} />
          {title}
        </h3>
        <span className="text-[11px] font-mono text-zinc-400">{sorted.length} ranked</span>
      </div>

      {sorted.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-500">
          No submission records available yet for this leaderboard.
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((row, idx) => {
            const rawVal = metric === 'averageMarksNumeric' ? (row[metric] ?? 0) : (row[metric] ?? 0);
            const pct = Math.min(100, Math.max(rawVal > 0 ? 4 : 0, (rawVal / maxValue) * 100));

            return (
              <div key={`${row[nameKey]}-${idx}`} className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-7 h-7 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 ${rankBadge(idx)}`}>
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-bold text-white truncate">{row[nameKey]}</p>
                      {subKey && row[subKey] ? (
                        <p className="text-[10px] font-mono text-zinc-500 truncate">{row[subKey]}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-black font-mono text-white">{formatVal(row)}</p>
                    <p className="text-[10px] text-zinc-500">
                      {row.approvedCount}/{row.totalSubmissions} approved
                    </p>
                  </div>
                </div>

                {/* Graphical Bar */}
                <div className="h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[10px] text-zinc-400">
                  <span>Pending: <strong className="text-amber-300">{row.pendingCount || 0}</strong></span>
                  <span>Correction: <strong className="text-rose-300">{row.correctionCount || 0}</strong></span>
                  <span>Avg Marks: <strong className="text-violet-300">{row.averageMarks ?? 'N/A'}</strong></span>
                  <span>Completion: <strong className="text-emerald-300">{row.completionRate ?? 0}%</strong></span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SubmissionsGraphicalView({ stats, facultyStats = [], sectionStats = [], subjectStats = [] }) {
  const [metric, setMetric] = useState('totalSubmissions');
  const [activeBoard, setActiveBoard] = useState('ALL'); // ALL | FACULTY | SECTION | SUBJECT

  const activeMetricObj = METRICS.find(m => m.key === metric) || METRICS[0];
  const total = stats?.totalSubmissions || 0;

  const statusSegments = [
    { label: 'Approved / Evaluated', count: stats?.approvedCount || stats?.evaluatedCount || 0, color: 'bg-emerald-500' },
    { label: 'Pending Evaluation', count: stats?.pendingCount || 0, color: 'bg-amber-500' },
    { label: 'Correction Required', count: stats?.correctionCount || 0, color: 'bg-rose-500' },
    { label: 'Rejected', count: stats?.rejectedCount || 0, color: 'bg-zinc-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="rounded-2xl bg-[#13131c] border border-violet-500/30 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Graphical Analysis & Leaderboards</h3>
            <p className="text-[11px] text-zinc-400">Live comparison across Faculty, Sections, and Subjects/Labs</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {METRICS.map(m => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMetric(m.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                metric === m.key
                  ? 'bg-violet-600 text-white border-violet-500'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Status Distribution Bar */}
      <div className="rounded-2xl bg-[#13131c] border border-zinc-800 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-violet-400" />
            Submission Status Distribution
          </h4>
          <span className="text-xs font-mono text-zinc-400">{total} total records</span>
        </div>

        <div className="h-4 w-full rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden flex">
          {total > 0 && statusSegments.map(seg => {
            const pct = (seg.count / total) * 100;
            if (pct <= 0) return null;
            return (
              <div
                key={seg.label}
                className={`${seg.color} h-full transition-all duration-500`}
                style={{ width: `${pct}%` }}
                title={`${seg.label}: ${seg.count} (${pct.toFixed(1)}%)`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          {statusSegments.map(seg => {
            const pct = total > 0 ? ((seg.count / total) * 100).toFixed(1) : '0.0';
            return (
              <div key={seg.label} className="flex items-center gap-1.5 text-zinc-300">
                <span className={`w-2.5 h-2.5 rounded-sm ${seg.color}`} />
                <span>{seg.label}:</span>
                <strong className="font-mono text-white">{seg.count}</strong>
                <span className="text-zinc-500">({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboard Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'ALL', label: 'All Leaderboards' },
          { key: 'FACULTY', label: 'Faculty Leaderboard' },
          { key: 'SECTION', label: 'Section Leaderboard' },
          { key: 'SUBJECT', label: 'Subject Leaderboard' },
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveBoard(tab.key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeBoard === tab.key
                ? 'bg-zinc-100 text-zinc-950 border-white'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboards Grid */}
      <div className={`grid gap-5 ${activeBoard === 'ALL' ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1'}`}>
        {(activeBoard === 'ALL' || activeBoard === 'FACULTY') && (
          <LeaderboardChart
            title="Faculty Leaderboard"
            icon={Users}
            iconColor="text-indigo-400"
            rows={facultyStats}
            nameKey="facultyName"
            subKey="employeeId"
            metric={metric}
            barGradient={activeMetricObj.color}
          />
        )}

        {(activeBoard === 'ALL' || activeBoard === 'SECTION') && (
          <LeaderboardChart
            title="Section Leaderboard"
            icon={Layers}
            iconColor="text-emerald-400"
            rows={sectionStats}
            nameKey="sectionName"
            metric={metric}
            barGradient={activeMetricObj.color}
          />
        )}

        {(activeBoard === 'ALL' || activeBoard === 'SUBJECT') && (
          <LeaderboardChart
            title="Subject Leaderboard"
            icon={BookOpen}
            iconColor="text-amber-400"
            rows={subjectStats}
            nameKey="subjectName"
            subKey="subjectCode"
            metric={metric}
            barGradient={activeMetricObj.color}
          />
        )}
      </div>
    </div>
  );
}
