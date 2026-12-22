'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  Eye,
  KeyRound,
  Search,
  CheckCircle2,
  AlertCircle,
  Users,
  X,
  RefreshCw,
  Save,
  EyeOff,
  Upload,
} from 'lucide-react';
import BulkUploadPanel from './BulkUploadPanel';

const DEPARTMENTS = ['CSE', 'IT', 'CSM', 'CAD', 'AIML', 'ECE', 'EEE', 'MECH', 'CIVIL'];

export default function FacultyRegistrationPanel({ onBack, onDataChanged }) {
  const [faculties, setFaculties] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('manual'); // 'manual' | 'bulk'
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showPwd, setShowPwd] = useState(false);

  // Registration Form
  const [form, setForm] = useState({
    employeeId: '',
    fullName: '',
    email: '',
    department: 'CSE',
    designation: 'Assistant Professor',
    password: '',
    confirmPassword: '',
  });
  const [allocDraft, setAllocDraft] = useState({ sectionId: '', labId: '', subjectName: '' });
  const [allocationsList, setAllocationsList] = useState([]);

  // Modals
  const [viewingFaculty, setViewingFaculty] = useState(null);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editAllocDraft, setEditAllocDraft] = useState({ sectionId: '', labId: '', subjectName: '' });
  const [resetModal, setResetModal] = useState(null);
  const [resetPin, setResetPin] = useState('');
  const [resetResult, setResetResult] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [facRes, secRes] = await Promise.all([
        fetch('/api/hod/faculty', { cache: 'no-store' }),
        fetch('/api/hod/sections?activeOnly=true', { cache: 'no-store' }),
      ]);
      const [facData, secData] = await Promise.all([facRes.json(), secRes.json()]);
      if (facData.success) setFaculties(facData.faculties || []);
      if (secData.success) setSections(secData.sections || []);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load faculty and classes.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedSectionObj = sections.find(s => s.id === allocDraft.sectionId) || null;
  const availableLabsForDraft = selectedSectionObj?.labs || [];

  const selectedEditSectionObj = sections.find(s => s.id === editAllocDraft.sectionId) || null;
  const availableLabsForEdit = selectedEditSectionObj?.labs || [];

  const handleAddAllocation = () => {
    if (!allocDraft.sectionId || !allocDraft.labId) {
      setFeedback({ type: 'error', text: 'Select both a section and a lab belonging to that section.' });
      return;
    }
    const sec = sections.find(s => s.id === allocDraft.sectionId);
    const lab = sec?.labs?.find(l => l.id === allocDraft.labId);
    if (!sec || !lab) return;

    const subjectName = allocDraft.subjectName.trim() || lab.name;
    const dup = allocationsList.some(a => a.sectionId === sec.id && a.labId === lab.id && a.subjectName.toLowerCase() === subjectName.toLowerCase());
    if (dup) {
      setFeedback({ type: 'error', text: 'This section / lab / subject allocation is already added.' });
      return;
    }

    setAllocationsList(prev => [
      ...prev,
      {
        sectionId: sec.id,
        sectionName: sec.name,
        labId: lab.id,
        labName: lab.name,
        subjectName,
      },
    ]);
    setAllocDraft({ sectionId: allocDraft.sectionId, labId: '', subjectName: '' });
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!/^\d{10}$/.test(form.password)) {
      setFeedback({ type: 'error', text: 'Faculty password must be exactly 10 numeric digits.' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFeedback({ type: 'error', text: 'Password and confirm password do not match.' });
      return;
    }

    // If user selected section+lab in draft but forgot to click Add, include it cleanly
    let finalAllocations = [...allocationsList];
    if (allocDraft.sectionId && allocDraft.labId) {
      const sec = sections.find(s => s.id === allocDraft.sectionId);
      const lab = sec?.labs?.find(l => l.id === allocDraft.labId);
      if (sec && lab) {
        const subjectName = allocDraft.subjectName.trim() || lab.name;
        const exists = finalAllocations.some(a => a.sectionId === sec.id && a.labId === lab.id && a.subjectName.toLowerCase() === subjectName.toLowerCase());
        if (!exists) {
          finalAllocations.push({ sectionId: sec.id, labId: lab.id, subjectName });
        }
      }
    }

    if (finalAllocations.length === 0) {
      setFeedback({ type: 'error', text: 'Please assign at least one section and lab to this faculty member.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          allocations: finalAllocations.map(a => ({
            sectionId: a.sectionId,
            labId: a.labId,
            subjectName: a.subjectName,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to register faculty.' });
        return;
      }

      setFeedback({ type: 'success', text: data.message });
      setForm({
        employeeId: '',
        fullName: '',
        email: '',
        department: 'CSE',
        designation: 'Assistant Professor',
        password: '',
        confirmPassword: '',
      });
      setAllocationsList([]);
      setAllocDraft({ sectionId: '', labId: '', subjectName: '' });
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while registering faculty.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (fac) => {
    setEditingFaculty(fac);
    setEditForm({
      id: fac.id,
      fullName: fac.fullName,
      employeeId: fac.employeeId === 'N/A' ? '' : fac.employeeId,
      email: fac.email,
      department: fac.department,
      designation: fac.designation || 'Assistant Professor',
      accountStatus: fac.accountStatus || 'ACTIVE',
      allocations: (fac.allocations || []).map(a => ({
        sectionId: a.sectionId,
        sectionName: a.section?.name || 'Section',
        labId: a.labId || '',
        labName: a.lab?.name || a.subject?.name || 'Lab',
        subjectName: a.subject?.name || a.lab?.name || 'Subject',
      })),
    });
    setEditAllocDraft({ sectionId: '', labId: '', subjectName: '' });
  };

  const handleAddAllocToEdit = () => {
    if (!editAllocDraft.sectionId || !editAllocDraft.labId) return;
    const sec = sections.find(s => s.id === editAllocDraft.sectionId);
    const lab = sec?.labs?.find(l => l.id === editAllocDraft.labId);
    if (!sec || !lab) return;
    const subjectName = editAllocDraft.subjectName.trim() || lab.name;
    if (editForm.allocations.some(a => a.sectionId === sec.id && a.labId === lab.id && a.subjectName.toLowerCase() === subjectName.toLowerCase())) {
      return;
    }
    setEditForm(prev => ({
      ...prev,
      allocations: [
        ...prev.allocations,
        { sectionId: sec.id, sectionName: sec.name, labId: lab.id, labName: lab.name, subjectName },
      ],
    }));
    setEditAllocDraft({ sectionId: editAllocDraft.sectionId, labId: '', subjectName: '' });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editForm.id,
          fullName: editForm.fullName,
          employeeId: editForm.employeeId,
          email: editForm.email,
          department: editForm.department,
          designation: editForm.designation,
          accountStatus: editForm.accountStatus,
          allocations: editForm.allocations.map(a => ({
            sectionId: a.sectionId,
            labId: a.labId || null,
            subjectName: a.subjectName,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update faculty.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      setEditingFaculty(null);
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update faculty.' });
    }
  };

  const handleDeleteFaculty = async (fac) => {
    if (!window.confirm(`Delete faculty "${fac.fullName}" (${fac.employeeId})? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/hod/faculty?id=${encodeURIComponent(fac.id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to delete faculty.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      await loadData();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting faculty.' });
    }
  };

  const handleResetPassword = async () => {
    if (resetPin && !/^\d{10}$/.test(resetPin)) {
      setFeedback({ type: 'error', text: 'Temporary password must be exactly 10 digits (or leave blank to auto-generate).' });
      return;
    }
    try {
      const res = await fetch('/api/hod/faculty', {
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
      setFeedback({ type: 'error', text: 'Network error during password reset.' });
    }
  };

  const filteredFaculties = faculties.filter(f => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      f.fullName.toLowerCase().includes(q) ||
      f.employeeId.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || f.accountStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-zinc-300 hover:text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Register a Faculty</h2>
            <p className="text-xs text-zinc-400">Create faculty accounts and assign them to specific registered sections and labs.</p>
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
          No active classes registered yet. Please register at least one Class & Lab first before assigning faculty.
        </div>
      )}

      {/* Manual vs Bulk Upload Mode Switch */}
      <div className="inline-flex rounded-xl bg-zinc-950 border border-zinc-800 p-1 gap-1">
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'manual' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Manual Registration
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            mode === 'bulk' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Bulk Upload
        </button>
      </div>

      {mode === 'bulk' ? (
        <BulkUploadPanel
          type="faculty"
          onImported={() => {
            loadData();
            if (onDataChanged) onDataChanged();
          }}
        />
      ) : (
      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#13131c] border border-zinc-800/80 p-6 space-y-5">
        <div className="border-b border-zinc-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            New Faculty Account & Lab Allocation
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Faculty ID *</label>
            <input
              type="text"
              required
              value={form.employeeId}
              onChange={(e) => setForm(p => ({ ...p, employeeId: e.target.value.toUpperCase() }))}
              placeholder="e.g. FAC-CSE-101"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Faculty Full Name *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm(p => ({ ...p, fullName: e.target.value }))}
              placeholder="e.g. Prof. S. R. Sharma"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Department</label>
            <select
              value={form.department}
              onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Initial Password (10 digits) *</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                required
                inputMode="numeric"
                maxLength={10}
                value={form.password}
                onChange={(e) => setForm(p => ({ ...p, password: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                placeholder="Exactly 10 numeric digits"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300"
              >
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
              placeholder="Re-enter 10-digit password"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Official Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
              placeholder="Auto-generated @bvcgroup.in"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Dynamic Section -> Lab Allocation Builder */}
        <div className="pt-3 border-t border-zinc-800/80 space-y-3">
          <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Assign Section, Lab & Subject *</h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={allocDraft.sectionId}
              onChange={(e) => setAllocDraft({ sectionId: e.target.value, labId: '', subjectName: '' })}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">1. Select Section...</option>
              {sections.map(sec => (
                <option key={sec.id} value={sec.id}>
                  {sec.name} ({sec.semester})
                </option>
              ))}
            </select>

            <select
              value={allocDraft.labId}
              disabled={!allocDraft.sectionId}
              onChange={(e) => {
                const lab = availableLabsForDraft.find(l => l.id === e.target.value);
                setAllocDraft(p => ({ ...p, labId: e.target.value, subjectName: lab?.name || '' }));
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            >
              <option value="">2. Select Lab...</option>
              {availableLabsForDraft.map(lab => (
                <option key={lab.id} value={lab.id}>{lab.name}</option>
              ))}
            </select>

            <input
              type="text"
              value={allocDraft.subjectName}
              onChange={(e) => setAllocDraft(p => ({ ...p, subjectName: e.target.value }))}
              placeholder="3. Subject (defaults to Lab)"
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />

            <button
              type="button"
              onClick={handleAddAllocation}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Allocation
            </button>
          </div>

          {allocationsList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allocationsList.map((a, idx) => (
                <span key={`${a.sectionId}-${a.labId}-${idx}`} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-indigo-500/30 text-xs text-zinc-100">
                  <span className="font-bold text-indigo-300">{a.sectionName}</span>
                  <span>→ {a.labName}</span>
                  {a.subjectName !== a.labName && <span className="text-zinc-400">({a.subjectName})</span>}
                  <button
                    type="button"
                    onClick={() => setAllocationsList(prev => prev.filter((_, i) => i !== idx))}
                    className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {submitting ? 'Registering Faculty...' : 'Register Faculty'}
          </button>
        </div>
      </form>
      )}

      {/* Faculty Summary & Table */}
      <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Registered Faculty Summary</h3>
            <p className="text-[11px] text-zinc-500">Total Registered Faculty: {faculties.length}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, email..."
                className="bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading faculty records...</div>
        ) : filteredFaculties.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">No faculty members registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/60 text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-3">Faculty ID</th>
                  <th className="px-4 py-3">Name & Email</th>
                  <th className="px-4 py-3">Assigned Sections & Labs</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredFaculties.map(fac => (
                  <tr key={fac.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3 font-mono text-indigo-300 font-semibold">{fac.employeeId}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{fac.fullName}</p>
                      <p className="text-[11px] text-zinc-500">{fac.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-md">
                        {(fac.allocations || []).length === 0 ? (
                          <span className="text-zinc-500 italic">No active allocations</span>
                        ) : (
                          fac.allocations.map(a => (
                            <span key={a.id} className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-[10px]">
                              {a.section?.name} • {a.lab?.name || a.subject?.name}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        fac.accountStatus === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {fac.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => setViewingFaculty(fac)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 cursor-pointer" title="View"><Eye className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => openEditModal(fac)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-indigo-300 cursor-pointer" title="Edit"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { setResetModal(fac); setResetPin(''); setResetResult(null); }} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-amber-300 cursor-pointer" title="Reset Password"><KeyRound className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => handleDeleteFaculty(fac)} className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-rose-500/60 text-rose-400 cursor-pointer" title="Delete Faculty (HOD only)"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Faculty Modal */}
      {viewingFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#13131c] border border-zinc-700 p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{viewingFaculty.fullName}</h3>
                <p className="text-xs font-mono text-indigo-300">{viewingFaculty.employeeId} • {viewingFaculty.email}</p>
              </div>
              <button onClick={() => setViewingFaculty(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p className="text-zinc-400">Department: <span className="text-zinc-100">{viewingFaculty.department}</span></p>
              <p className="text-zinc-400">Status: <span className="text-zinc-100">{viewingFaculty.accountStatus}</span></p>
              <p className="text-zinc-400">Tasks Created: <span className="text-zinc-100">{viewingFaculty.tasksCount}</span></p>
              <p className="text-zinc-400 pt-2 font-semibold">Active Allocations:</p>
              <div className="space-y-1.5">
                {(viewingFaculty.allocations || []).map(a => (
                  <div key={a.id} className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800">
                    <span className="font-bold text-indigo-300">{a.section?.name}</span> — {a.lab?.name || a.subject?.name}
                    {a.subject?.name && a.subject.name !== a.lab?.name && (
                      <span className="text-zinc-500"> ({a.subject.name})</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Faculty Modal */}
      {editingFaculty && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#13131c] border border-indigo-500/40 p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Edit Faculty</h3>
              <button onClick={() => setEditingFaculty(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Faculty ID</label>
                  <input type="text" required value={editForm.employeeId} onChange={(e) => setEditForm(p => ({ ...p, employeeId: e.target.value.toUpperCase() }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white font-mono" />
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
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Account Status</label>
                  <select value={editForm.accountStatus} onChange={(e) => setEditForm(p => ({ ...p, accountStatus: e.target.value }))} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white">
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-3 space-y-2.5">
                <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Allocations</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select value={editAllocDraft.sectionId} onChange={(e) => setEditAllocDraft({ sectionId: e.target.value, labId: '', subjectName: '' })} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-white">
                    <option value="">Select section...</option>
                    {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select value={editAllocDraft.labId} disabled={!editAllocDraft.sectionId} onChange={(e) => {
                    const lab = availableLabsForEdit.find(l => l.id === e.target.value);
                    setEditAllocDraft(p => ({ ...p, labId: e.target.value, subjectName: lab?.name || '' }));
                  }} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-white disabled:opacity-50">
                    <option value="">Select lab...</option>
                    {availableLabsForEdit.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                  <button type="button" onClick={handleAddAllocToEdit} className="px-3 py-2 rounded-lg bg-indigo-600/25 border border-indigo-500/40 text-indigo-200 text-xs font-bold cursor-pointer">
                    + Add Lab
                  </button>
                </div>
                <div className="space-y-1.5">
                  {editForm.allocations.map((a, idx) => (
                    <div key={`${a.sectionId}-${a.labId}-${idx}`} className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs">
                      <span><strong className="text-indigo-300">{a.sectionName}</strong> → {a.labName} ({a.subjectName})</span>
                      <button type="button" onClick={() => setEditForm(p => ({ ...p, allocations: p.allocations.filter((_, i) => i !== idx) }))} className="text-rose-400 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingFaculty(null)} className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer">Save Changes</button>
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
              <h3 className="text-base font-bold text-white flex items-center gap-2"><KeyRound className="w-4 h-4 text-amber-400" /> Reset Faculty Password</h3>
              <button onClick={() => setResetModal(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-zinc-400">Resetting credentials for <strong className="text-white">{resetModal.fullName}</strong> revokes active sessions and requires a password change on next login.</p>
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
