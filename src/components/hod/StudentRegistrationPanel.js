'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Edit3,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  X,
  RefreshCw,
  Save,
  Upload,
  Trash2,
} from 'lucide-react';
import BulkUploadPanel from './BulkUploadPanel';

export default function StudentRegistrationPanel({ onBack, onDataChanged }) {
  const [students, setStudents] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('manual'); // 'manual' | 'bulk'
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [showPwd, setShowPwd] = useState(false);

  const [form, setForm] = useState({
    registerNumber: '',
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    academicYear: '',
    semester: '',
    sectionId: '',
  });

  const [viewingStudent, setViewingStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [resetModal, setResetModal] = useState(null);
  const [resetPin, setResetPin] = useState('');
  const [resetResult, setResetResult] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [stuRes, secRes] = await Promise.all([
        fetch('/api/hod/students?limit=500', { cache: 'no-store' }),
        fetch('/api/hod/sections?activeOnly=true', { cache: 'no-store' }),
      ]);
      const [stuData, secData] = await Promise.all([stuRes.json(), secRes.json()]);
      if (stuData.success) setStudents(stuData.students || []);
      if (secData.success) setSections(secData.sections || []);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load students and active sections.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Dynamically derive filter options from registered active sections
  const deptOptions = Array.from(new Set(sections.map(s => s.department?.code || 'CSE')));
  const yearOptions = Array.from(new Set(
    sections
      .filter(s => !form.department || (s.department?.code || 'CSE') === form.department)
      .map(s => s.yearOfStudy || 'II')
  ));
  const semOptions = Array.from(new Set(
    sections
      .filter(s =>
        (!form.department || (s.department?.code || 'CSE') === form.department) &&
        (!form.academicYear || (s.yearOfStudy || 'II') === form.academicYear)
      )
      .map(s => s.semester)
  ));
  const filteredSectionOptions = sections.filter(s =>
    (!form.department || (s.department?.code || 'CSE') === form.department) &&
    (!form.academicYear || (s.yearOfStudy || 'II') === form.academicYear) &&
    (!form.semester || s.semester === form.semester)
  );

  const handleSelectSection = (secId) => {
    const sec = sections.find(s => s.id === secId);
    if (!sec) {
      setForm(p => ({ ...p, sectionId: '' }));
      return;
    }
    setForm(p => ({
      ...p,
      sectionId: sec.id,
      department: sec.department?.code || 'CSE',
      academicYear: sec.yearOfStudy || 'II',
      semester: sec.semester || '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!/^\d{10}$/.test(form.password)) {
      setFeedback({ type: 'error', text: 'Student password must be exactly 10 numeric digits.' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFeedback({ type: 'error', text: 'Password and confirm password do not match.' });
      return;
    }
    if (!form.sectionId) {
      setFeedback({ type: 'error', text: 'Please select a registered active section.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/hod/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registerNumber: form.registerNumber,
          fullName: form.fullName,
          email: form.email || undefined,
          password: form.password,
          confirmPassword: form.confirmPassword,
          sectionId: form.sectionId,
          department: form.department,
          semester: form.semester,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to register student.' });
        return;
      }

      setFeedback({ type: 'success', text: data.message });
      setForm(p => ({
        ...p,
        registerNumber: '',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
      }));
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while registering student.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (stu) => {
    setEditingStudent(stu);
    setEditForm({
      id: stu.id,
      registerNumber: stu.rollNumber === 'N/A' ? '' : stu.rollNumber,
      fullName: stu.fullName,
      email: stu.email,
      sectionId: stu.sectionId || '',
      accountStatus: stu.accountStatus || 'ACTIVE',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hod/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editForm.id,
          registerNumber: editForm.registerNumber,
          fullName: editForm.fullName,
          email: editForm.email,
          sectionId: editForm.sectionId || undefined,
          accountStatus: editForm.accountStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update student.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      setEditingStudent(null);
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating student.' });
    }
  };

  const handleDeleteStudent = async (st) => {
    if (!window.confirm(`Delete student "${st.fullName}" (${st.rollNumber})? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/hod/students?id=${encodeURIComponent(st.id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to delete student.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting student.' });
    }
  };

  const handleResetPassword = async () => {
    if (resetPin && !/^\d{10}$/.test(resetPin)) {
      setFeedback({ type: 'error', text: 'Temporary password must be exactly 10 digits (or blank to auto-generate).' });
      return;
    }
    try {
      const res = await fetch('/api/hod/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: resetModal.id,
          action: 'RESET_PASSWORD',
          newPassword: resetPin || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Password reset failed.' });
        return;
      }
      setResetResult(data.temporaryPassword);
      setFeedback({ type: 'success', text: data.message });
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to reset student password.' });
    }
  };

  const filteredStudents = students.filter(st => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      st.fullName.toLowerCase().includes(q) ||
      st.rollNumber.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q);
    const matchesSec = sectionFilter === 'ALL' || st.sectionId === sectionFilter || (sectionFilter === 'UNASSIGNED' && !st.sectionId);
    return matchesSearch && matchesSec;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Register a Student</h2>
            <p className="text-xs text-zinc-400">Enroll students into active registered sections. Tasks follow their active section automatically.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-300 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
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

      {sections.length === 0 && !loading && (
        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-600/40 text-amber-200 text-xs">
          No active sections registered yet. Please use <strong>Register a Class</strong> first so students can be assigned to an active section.
        </div>
      )}

      {/* Manual vs Bulk Upload Mode Switch */}
      <div className="inline-flex rounded-xl bg-zinc-950 border border-zinc-800 p-1 gap-1">
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'manual' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Manual Registration
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            mode === 'bulk' ? 'bg-emerald-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Bulk Upload
        </button>
      </div>

      {mode === 'bulk' ? (
        <BulkUploadPanel
          type="student"
          onImported={() => {
            loadData();
            if (onDataChanged) onDataChanged();
          }}
        />
      ) : (
      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#13131c] border border-zinc-800/80 p-6 space-y-5">
        <div className="border-b border-zinc-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            New Student Registration
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Register Number *</label>
            <input
              type="text"
              required
              value={form.registerNumber}
              onChange={(e) => setForm(p => ({ ...p, registerNumber: e.target.value.toUpperCase() }))}
              placeholder="e.g. 24221A0501"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Student Full Name *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm(p => ({ ...p, fullName: e.target.value }))}
              placeholder="e.g. A. Surya Teja"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="Auto @bvcgroup.in"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Password (10 digits) *</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                inputMode="numeric"
                maxLength={10}
                value={form.password}
                onChange={(e) => setForm(p => ({ ...p, password: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                placeholder="10 numeric digits"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300">
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Confirm Password *</label>
            <input
              type={showPwd ? 'text' : 'password'}
              required
              inputMode="numeric"
              maxLength={10}
              value={form.confirmPassword}
              onChange={(e) => setForm(p => ({ ...p, confirmPassword: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
              placeholder="Re-enter 10 digits"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Department</label>
            <select
              value={form.department}
              onChange={(e) => setForm(p => ({ ...p, department: e.target.value, academicYear: '', semester: '', sectionId: '' }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Departments</option>
              {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Academic Year</label>
            <select
              value={form.academicYear}
              onChange={(e) => setForm(p => ({ ...p, academicYear: e.target.value, semester: '', sectionId: '' }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Years</option>
              {yearOptions.map(y => <option key={y} value={y}>{y} Year</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Semester</label>
            <select
              value={form.semester}
              onChange={(e) => setForm(p => ({ ...p, semester: e.target.value, sectionId: '' }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Semesters</option>
              {semOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Assigned Section / Class *</label>
            <select
              required
              value={form.sectionId}
              onChange={(e) => handleSelectSection(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">Select active registered section...</option>
              {filteredSectionOptions.map(sec => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} — {sec.semester} ({sec.studentCount}/{sec.capacity} students)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {submitting ? 'Registering Student...' : 'Register Student'}
          </button>
        </div>
      </form>
      )}

      {/* Student Summary & Table */}
      <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Registered Students Summary</h3>
            <p className="text-[11px] text-zinc-500">Total Registered Students: {students.length}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roll no, name..."
                className="bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="ALL">All Sections</option>
              {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              <option value="UNASSIGNED">Unassigned / Other Dept</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">No matching students found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/60 text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-3">Register No</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Year / Semester</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredStudents.map(st => (
                  <tr key={st.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3 font-mono text-emerald-300 font-semibold">{st.rollNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{st.fullName}</p>
                      <p className="text-[11px] text-zinc-500">{st.email}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      <p>{st.yearOfStudy ? `${st.yearOfStudy} Year` : st.batchYear}</p>
                      <p className="text-[11px] text-zinc-500">{st.semester || st.department}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        st.sectionId
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {st.sectionName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        st.accountStatus === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {st.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => setViewingStudent(st)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 cursor-pointer" title="View"><Eye className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => openEditModal(st)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-300 cursor-pointer" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { setResetModal(st); setResetPin(''); setResetResult(null); }} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300 cursor-pointer" title="Reset Password"><KeyRound className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => handleDeleteStudent(st)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-rose-500/60 text-rose-400 cursor-pointer" title="Delete Student (HOD only)"><Trash2 className="w-3.5 h-3.5" /></button>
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
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-zinc-700 p-6 space-y-3 text-xs">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{viewingStudent.fullName}</h3>
                <p className="font-mono text-emerald-300">{viewingStudent.rollNumber}</p>
              </div>
              <button onClick={() => setViewingStudent(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-zinc-400">Email: <span className="text-zinc-100">{viewingStudent.email}</span></p>
            <p className="text-zinc-400">Department: <span className="text-zinc-100">{viewingStudent.department}</span></p>
            <p className="text-zinc-400">Section: <span className="text-zinc-100">{viewingStudent.sectionName}</span></p>
            <p className="text-zinc-400">Semester: <span className="text-zinc-100">{viewingStudent.semester || 'N/A'}</span></p>
            <p className="text-zinc-400">Status: <span className="text-zinc-100">{viewingStudent.accountStatus}</span></p>
            <p className="text-zinc-400">Observations: <span className="text-zinc-100">{viewingStudent.observationsCount}</span></p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStudent && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-emerald-500/40 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Edit Student</h3>
              <button onClick={() => setEditingStudent(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Register Number</label>
                <input type="text" required value={editForm.registerNumber} onChange={(e) => setEditForm(p => ({ ...p, registerNumber: e.target.value.toUpperCase() }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Full Name</label>
                <input type="text" required value={editForm.fullName} onChange={(e) => setEditForm(p => ({ ...p, fullName: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Email</label>
                <input type="email" required value={editForm.email} onChange={(e) => setEditForm(p => ({ ...p, email: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Assigned Section</label>
                <select value={editForm.sectionId} onChange={(e) => setEditForm(p => ({ ...p, sectionId: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white">
                  <option value="">Keep Unassigned</option>
                  {sections.map(s => <option key={s.id} value={s.id}>{s.name} ({s.semester})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Account Status</label>
                <select value={editForm.accountStatus} onChange={(e) => setEditForm(p => ({ ...p, accountStatus: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white">
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingStudent(null)} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-amber-500/40 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white flex items-center gap-2"><KeyRound className="w-4 h-4 text-amber-400" /> Reset Student Password</h3>
              <button onClick={() => setResetModal(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-zinc-400">Resetting credentials for <strong className="text-white">{resetModal.fullName}</strong> revokes existing sessions and requires a password change on next login.</p>
            {resetResult ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 text-center">
                <p className="text-xs text-emerald-300">Temporary 10-Digit Password (shown once):</p>
                <p className="text-2xl font-mono font-black tracking-widest text-white select-all">{resetResult}</p>
                <button onClick={() => setResetModal(null)} className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer">Done</button>
              </div>
            ) : (
              <>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  value={resetPin}
                  onChange={(e) => setResetPin(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Optional 10-digit PIN (blank = auto-generate)"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setResetModal(null)} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer">Cancel</button>
                  <button onClick={handleResetPassword} className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer">Reset & Revoke Sessions</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
