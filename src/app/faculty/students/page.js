'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Eye,
  Pencil,
  KeyRound,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

export default function FacultyStudentsPage() {
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', email: '' });
  const [resetModal, setResetModal] = useState(null);
  const [resetResult, setResetResult] = useState(null);
  const [resetting, setResetting] = useState(false);

  const loadStudents = useCallback(async () => {
    const facultyId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') || '' : '';
    if (!facultyId) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/faculty/students?facultyId=${encodeURIComponent(facultyId)}&sectionId=${encodeURIComponent(sectionFilter)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setAllocations(data.allocations || []);
        setStudents(data.students || []);
      } else {
        setFeedback({ type: 'error', text: data.error || 'Failed to load assigned students.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while loading students.' });
    } finally {
      setLoading(false);
    }
  }, [sectionFilter]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const facultyId = localStorage.getItem('bvcec-user-id') || '';
    try {
      const res = await fetch('/api/faculty/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId,
          studentId: editing.id,
          fullName: editForm.fullName,
          email: editForm.email,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update student.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      setEditing(null);
      await loadStudents();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating student.' });
    }
  };

  const handleResetPassword = async () => {
    const facultyId = localStorage.getItem('bvcec-user-id') || '';
    setResetting(true);
    try {
      const res = await fetch('/api/faculty/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId,
          studentId: resetModal.id,
          action: 'RESET_PASSWORD',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Password reset failed.' });
        return;
      }
      setResetResult(data.temporaryPassword);
      setFeedback({ type: 'success', text: data.message });
    } catch {
      setFeedback({ type: 'error', text: 'Network error during password reset.' });
    } finally {
      setResetting(false);
    }
  };

  const uniqueSections = Array.from(
    new Map(allocations.map(a => [a.sectionId, a.sectionName])).entries()
  );

  const filtered = students.filter(st => {
    const q = search.trim().toLowerCase();
    return !q ||
      st.fullName.toLowerCase().includes(q) ||
      st.rollNumber.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" />
            My Assigned Students
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            View, update permitted profile details, or reset passwords for students in your allocated labs and sections.
          </p>
        </div>
        <button
          type="button"
          onClick={loadStudents}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-300 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {feedback && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
          feedback.type === 'success'
            ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300'
            : 'bg-rose-950/40 border-rose-700/50 text-rose-300'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search register number, name, email..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white"
        >
          <option value="ALL">All Assigned Sections</option>
          {uniqueSections.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </div>

      {/* Assigned Students Table (NO Delete/Dustbin icon!) */}
      <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading assigned students...</div>
        ) : allocations.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No lab or section allocations are currently assigned to your account. Contact the HOD.
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">No students match your search/filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/60 text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-3">Register No</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Year / Semester</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Allocated Lab</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filtered.map(st => (
                  <tr key={st.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3 font-mono text-indigo-300 font-semibold">{st.rollNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{st.fullName}</p>
                      <p className="text-[11px] text-zinc-500">{st.email}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{st.department}</td>
                    <td className="px-4 py-3 text-zinc-300">
                      <p>{st.academicYear}</p>
                      <p className="text-[11px] text-zinc-500">{st.semester}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-[10px] font-bold">
                        {st.sectionName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{st.labs.join(', ') || 'N/A'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => setViewing(st)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer" title="View Student">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => { setEditing(st); setEditForm({ fullName: st.fullName, email: st.email }); }} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-300 hover:border-emerald-500/50 cursor-pointer" title="Edit Student">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => { setResetModal(st); setResetResult(null); }} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300 hover:border-amber-500/50 cursor-pointer" title="Reset Password">
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-zinc-700 p-6 space-y-3 text-xs">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{viewing.fullName}</h3>
                <p className="font-mono text-indigo-300">{viewing.rollNumber}</p>
              </div>
              <button onClick={() => setViewing(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-zinc-400">Email: <span className="text-zinc-100">{viewing.email}</span></p>
            <p className="text-zinc-400">Department: <span className="text-zinc-100">{viewing.department}</span></p>
            <p className="text-zinc-400">Academic Year: <span className="text-zinc-100">{viewing.academicYear}</span></p>
            <p className="text-zinc-400">Semester: <span className="text-zinc-100">{viewing.semester}</span></p>
            <p className="text-zinc-400">Section: <span className="text-zinc-100">{viewing.sectionName}</span></p>
            <p className="text-zinc-400">Labs: <span className="text-zinc-100">{viewing.labs.join(', ') || 'N/A'}</span></p>
          </div>
        </div>
      )}

      {/* Edit Modal (restricted fields only) */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-emerald-500/40 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white">Edit Student ({editing.rollNumber})</h3>
              <button onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Full Name</label>
                <input type="text" required value={editForm.fullName} onChange={(e) => setEditForm(p => ({ ...p, fullName: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Official Email</label>
                <input type="email" required value={editForm.email} onChange={(e) => setEditForm(p => ({ ...p, email: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" />
              </div>
              <p className="text-[11px] text-zinc-500">Department, academic year, semester, and section can only be changed by the HOD.</p>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-amber-500/40 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white flex items-center gap-2"><KeyRound className="w-4 h-4 text-amber-400" /> Reset Student Password</h3>
              <button onClick={() => setResetModal(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-zinc-400">Generate a new 10-digit initial password for <strong className="text-white">{resetModal.fullName}</strong> ({resetModal.rollNumber}). Existing sessions will be invalidated.</p>
            {resetResult ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 text-center">
                <p className="text-xs text-emerald-300">New Temporary 10-Digit Password (shown once):</p>
                <p className="text-2xl font-mono font-black tracking-widest text-white select-all">{resetResult}</p>
                <button onClick={() => setResetModal(null)} className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Done</button>
              </div>
            ) : (
              <div className="flex justify-end gap-2">
                <button onClick={() => setResetModal(null)} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer">Cancel</button>
                <button onClick={handleResetPassword} disabled={resetting} className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer">
                  {resetting ? 'Resetting...' : 'Generate New Password'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
