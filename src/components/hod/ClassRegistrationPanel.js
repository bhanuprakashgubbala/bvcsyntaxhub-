'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertCircle,
  FlaskConical,
  Layers,
  Users,
  GraduationCap,
  X,
  RefreshCw,
  Power,
  Save,
  Upload,
} from 'lucide-react';
import BulkUploadPanel from './BulkUploadPanel';

const DEPARTMENTS = ['CSE', 'IT', 'CSM', 'CAD', 'AIML', 'ECE', 'EEE', 'MECH', 'CIVIL'];
const YEAR_OPTIONS = [
  { value: 'I', label: 'I Year (First Year)' },
  { value: 'II', label: 'II Year (Second Year)' },
  { value: 'III', label: 'III Year (Third Year)' },
  { value: 'IV', label: 'IV Year (Fourth Year)' },
];
const SEMESTER_OPTIONS = [
  'I Semester (1-1)',
  'II Semester (1-2)',
  'III Semester (2-1)',
  'IV Semester (2-2)',
  'V Semester (3-1)',
  'VI Semester (3-2)',
  'VII Semester (4-1)',
  'VIII Semester (4-2)',
];
const SECTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function ClassRegistrationPanel({ onBack, onDataChanged }) {
  const [sections, setSections] = useState([]);
  const [summary, setSummary] = useState({ totalSections: 0, activeSections: 0, totalLabs: 0, byYear: {}, bySemester: {} });
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('manual'); // 'manual' | 'bulk'
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Registration Form State
  const [form, setForm] = useState({
    department: 'CSE',
    academicYear: '2025-2026',
    yearOfStudy: 'II',
    semester: 'IV Semester (2-2)',
    sectionName: 'A',
    capacity: 60,
  });
  const [labInput, setLabInput] = useState('');
  const [labsList, setLabsList] = useState([]);

  // View / Edit Modals
  const [viewingSection, setViewingSection] = useState(null);
  const [editingSection, setEditingSection] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [newLabName, setNewLabName] = useState('');
  const [editingLabId, setEditingLabId] = useState(null);
  const [editingLabName, setEditingLabName] = useState('');

  const loadSections = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/hod/sections', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setSections(data.sections || []);
        setSummary(data.summary || { totalSections: 0, activeSections: 0, totalLabs: 0, byYear: {}, bySemester: {} });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to load registered classes.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  const handleAddLabToForm = () => {
    const clean = labInput.trim();
    if (!clean) return;
    if (labsList.some(l => l.toLowerCase() === clean.toLowerCase())) {
      setFeedback({ type: 'error', text: `Lab "${clean}" is already in the list.` });
      return;
    }
    setLabsList(prev => [...prev, clean]);
    setLabInput('');
    setFeedback(null);
  };

  const handleRemoveLabFromForm = (idx) => {
    setLabsList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (labsList.length === 0) {
      setFeedback({ type: 'error', text: 'Please add at least one lab associated with this section.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          capacity: Number(form.capacity) || 60,
          labs: labsList.map(name => ({ name })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to register class.' });
        return;
      }

      setFeedback({ type: 'success', text: data.message || 'Class registered successfully!' });
      setLabsList([]);
      setLabInput('');
      await loadSections();
      if (onDataChanged) onDataChanged();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Network error while registering class.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSection = async (sec) => {
    if (!window.confirm(`Delete class "${sec.name}" (${sec.semester})? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/hod/sections?id=${encodeURIComponent(sec.id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Cannot delete section.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      await loadSections();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete section.' });
    }
  };

  const handleToggleSectionStatus = async (sec) => {
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOGGLE_STATUS', id: sec.id }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: 'success', text: data.message });
        await loadSections();
        if (onDataChanged) onDataChanged();
      } else {
        setFeedback({ type: 'error', text: data.error });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update section status.' });
    }
  };

  const openEditModal = (sec) => {
    const letterMatch = sec.name.match(/([A-Z])$/);
    setEditingSection(sec);
    setEditForm({
      id: sec.id,
      department: sec.department?.code || 'CSE',
      academicYear: sec.academicYear || '2025-2026',
      yearOfStudy: sec.yearOfStudy || 'II',
      semester: sec.semester || 'IV Semester (2-2)',
      sectionName: letterMatch ? letterMatch[1] : 'A',
      capacity: sec.capacity || 60,
      isActive: sec.isActive,
    });
    setNewLabName('');
    setEditingLabId(null);
  };

  const handleSaveSectionEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_SECTION', ...editForm }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update section.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      setEditingSection(null);
      await loadSections();
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating section.' });
    }
  };

  const handleAddLabToExisting = async (sectionId) => {
    const clean = newLabName.trim();
    if (!clean) return;
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ADD_LAB', sectionId, name: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to add lab.' });
        return;
      }
      setNewLabName('');
      setFeedback({ type: 'success', text: data.message });
      await loadSections();
      // Refresh modal section object
      const fresh = await fetch('/api/hod/sections', { cache: 'no-store' }).then(r => r.json());
      if (fresh.success) {
        const updatedSec = fresh.sections.find(s => s.id === sectionId);
        if (updatedSec) setEditingSection(updatedSec);
      }
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to add lab.' });
    }
  };

  const handleRenameLab = async (sectionId, labId) => {
    const clean = editingLabName.trim();
    if (!clean) return;
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_LAB', labId, name: clean }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Failed to rename lab.' });
        return;
      }
      setEditingLabId(null);
      setEditingLabName('');
      setFeedback({ type: 'success', text: data.message });
      await loadSections();
      const fresh = await fetch('/api/hod/sections', { cache: 'no-store' }).then(r => r.json());
      if (fresh.success) {
        const updatedSec = fresh.sections.find(s => s.id === sectionId);
        if (updatedSec) setEditingSection(updatedSec);
      }
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update lab.' });
    }
  };

  const handleRemoveLab = async (sectionId, labId) => {
    try {
      const res = await fetch('/api/hod/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REMOVE_LAB', labId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: 'error', text: data.error || 'Cannot remove lab.' });
        return;
      }
      setFeedback({ type: 'success', text: data.message });
      await loadSections();
      const fresh = await fetch('/api/hod/sections', { cache: 'no-store' }).then(r => r.json());
      if (fresh.success) {
        const updatedSec = fresh.sections.find(s => s.id === sectionId);
        if (updatedSec) setEditingSection(updatedSec);
      }
      if (onDataChanged) onDataChanged();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to remove lab.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 text-zinc-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Register a Class & Labs</h2>
            <p className="text-xs text-zinc-400">Foundation step: define sections and their associated laboratory courses.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadSections}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-300 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Feedback Banner */}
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
          <button type="button" onClick={() => setFeedback(null)} className="opacity-70 hover:opacity-100"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Manual vs Bulk Upload Mode Switch */}
      <div className="inline-flex rounded-xl bg-zinc-950 border border-zinc-800 p-1 gap-1">
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'manual' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Manual Registration
        </button>
        <button
          type="button"
          onClick={() => setMode('bulk')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            mode === 'bulk' ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Bulk Upload
        </button>
      </div>

      {mode === 'bulk' ? (
        <BulkUploadPanel
          type="class"
          onImported={() => {
            loadSections();
            if (onDataChanged) onDataChanged();
          }}
        />
      ) : (
      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#13131c] border border-zinc-800/80 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-violet-400" />
            New Class / Section Registration
          </h3>
          <span className="text-xs font-mono text-violet-300 bg-violet-500/10 border border-violet-500/30 px-2.5 py-1 rounded-lg">
            Preview: {form.yearOfStudy}-{form.department}-{form.sectionName}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Department *</label>
            <select
              value={form.department}
              onChange={(e) => setForm(prev => ({ ...prev, department: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Academic Year *</label>
            <input
              type="text"
              required
              value={form.academicYear}
              onChange={(e) => setForm(prev => ({ ...prev, academicYear: e.target.value }))}
              placeholder="e.g. 2025-2026"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Year of Study *</label>
            <select
              value={form.yearOfStudy}
              onChange={(e) => setForm(prev => ({ ...prev, yearOfStudy: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {YEAR_OPTIONS.map(y => <option key={y.value} value={y.value}>{y.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Semester *</label>
            <select
              value={form.semester}
              onChange={(e) => setForm(prev => ({ ...prev, semester: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {SEMESTER_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Section Name *</label>
            <select
              value={form.sectionName}
              onChange={(e) => setForm(prev => ({ ...prev, sectionName: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {SECTION_LETTERS.map(s => <option key={s} value={s}>Section {s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Student Capacity</label>
            <input
              type="number"
              min={1}
              max={500}
              value={form.capacity}
              onChange={(e) => setForm(prev => ({ ...prev, capacity: e.target.value }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        {/* Multiple Labs Builder */}
        <div className="pt-2 border-t border-zinc-800/80 space-y-3">
          <label className="block text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4 text-emerald-400" />
            Associated Labs for this Section *
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={labInput}
              onChange={(e) => setLabInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddLabToForm();
                }
              }}
              placeholder="e.g. Java Programming Lab, Python Programming Lab, DBMS Lab"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
            <button
              type="button"
              onClick={handleAddLabToForm}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Lab
            </button>
          </div>

          {labsList.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {labsList.map((lab, idx) => (
                <span
                  key={`${lab}-${idx}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-100"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
                  {lab}
                  <button
                    type="button"
                    onClick={() => handleRemoveLabFromForm(idx)}
                    className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-zinc-500">Add one or more labs before registering the section.</p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm shadow-lg shadow-violet-600/25 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {submitting ? 'Saving Class...' : 'Register Class & Labs'}
          </button>
        </div>
      </form>
      )}

      {/* Class Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#13131c] border border-zinc-800/80">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Total Sections</p>
          <p className="text-2xl font-black text-white mt-1">{summary.totalSections}</p>
          <p className="text-[11px] text-emerald-400 mt-0.5">{summary.activeSections} active</p>
        </div>
        <div className="p-4 rounded-xl bg-[#13131c] border border-zinc-800/80">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Total Labs</p>
          <p className="text-2xl font-black text-emerald-400 mt-1">{summary.totalLabs}</p>
          <p className="text-[11px] text-zinc-500 mt-0.5">Across registered sections</p>
        </div>
        <div className="p-4 rounded-xl bg-[#13131c] border border-zinc-800/80">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">By Year</p>
          <div className="mt-1.5 space-y-0.5 text-xs text-zinc-300">
            {Object.keys(summary.byYear || {}).length === 0 ? (
              <span className="text-zinc-500">None registered</span>
            ) : (
              Object.entries(summary.byYear).map(([yr, cnt]) => (
                <div key={yr} className="flex justify-between"><span>{yr}</span><span className="font-mono text-violet-300">{cnt}</span></div>
              ))
            )}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-[#13131c] border border-zinc-800/80">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">By Semester</p>
          <div className="mt-1.5 space-y-0.5 text-xs text-zinc-300">
            {Object.keys(summary.bySemester || {}).length === 0 ? (
              <span className="text-zinc-500">None registered</span>
            ) : (
              Object.entries(summary.bySemester).map(([sem, cnt]) => (
                <div key={sem} className="flex justify-between gap-2"><span className="truncate">{sem}</span><span className="font-mono text-emerald-300">{cnt}</span></div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Registered Sections Table */}
      <div className="rounded-2xl bg-[#13131c] border border-zinc-800/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Registered Classes & Sections</h3>
          <span className="text-xs text-zinc-500">{sections.length} total</span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-400">Loading registered classes...</div>
        ) : sections.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No classes registered yet. Use the form above to register your first section and labs.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/60 text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Year / Semester</th>
                  <th className="px-4 py-3">Labs</th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">Faculty</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {sections.map(sec => (
                  <tr key={sec.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-white">{sec.name}</p>
                      <p className="text-[11px] text-zinc-500">{sec.department?.code || 'CSE'} • {sec.academicYear} • Cap {sec.capacity}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      <p>{sec.yearOfStudy} Year</p>
                      <p className="text-[11px] text-zinc-500">{sec.semester}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(sec.labs || []).map(lab => (
                          <span key={lab.id} className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px]">
                            {lab.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-zinc-200">{sec.studentCount}</td>
                    <td className="px-4 py-3 text-center font-mono text-indigo-300">{sec.facultyCount}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        sec.isActive
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}>
                        {sec.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingSection(sec)}
                          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-300 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(sec)}
                          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-violet-500/60 text-violet-300 cursor-pointer"
                          title="Edit Section & Labs"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSectionStatus(sec)}
                          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-amber-500/60 text-amber-300 cursor-pointer"
                          title={sec.isActive ? 'Deactivate Section' : 'Activate Section'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec)}
                          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-rose-500/60 text-rose-400 cursor-pointer"
                          title="Delete Section (HOD only)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
      {viewingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#13131c] border border-zinc-700 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{viewingSection.name}</h3>
                <p className="text-xs text-zinc-400">{viewingSection.department?.name} • {viewingSection.semester}</p>
              </div>
              <button onClick={() => setViewingSection(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <GraduationCap className="w-4 h-4 mx-auto text-violet-400 mb-1" />
                <p className="text-lg font-bold text-white">{viewingSection.studentCount}</p>
                <p className="text-[10px] text-zinc-500">Students / {viewingSection.capacity}</p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <Users className="w-4 h-4 mx-auto text-indigo-400 mb-1" />
                <p className="text-lg font-bold text-white">{viewingSection.facultyCount}</p>
                <p className="text-[10px] text-zinc-500">Faculty Assigned</p>
              </div>
              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <FlaskConical className="w-4 h-4 mx-auto text-emerald-400 mb-1" />
                <p className="text-lg font-bold text-white">{viewingSection.labs?.length || 0}</p>
                <p className="text-[10px] text-zinc-500">Labs</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-300 mb-2">Assigned Labs</p>
              <div className="space-y-1.5">
                {(viewingSection.labs || []).map(l => (
                  <div key={l.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs">
                    <span className="text-zinc-100">{l.name}</span>
                    <span className="font-mono text-[10px] text-zinc-500">{l.code}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Section & Labs Modal */}
      {editingSection && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#13131c] border border-violet-500/40 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-bold text-white">Edit Section: {editingSection.name}</h3>
              <button onClick={() => setEditingSection(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveSectionEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Department</label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm(p => ({ ...p, department: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={editForm.academicYear}
                    onChange={(e) => setEditForm(p => ({ ...p, academicYear: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Year of Study</label>
                  <select
                    value={editForm.yearOfStudy}
                    onChange={(e) => setEditForm(p => ({ ...p, yearOfStudy: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {YEAR_OPTIONS.map(y => <option key={y.value} value={y.value}>{y.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Semester</label>
                  <select
                    value={editForm.semester}
                    onChange={(e) => setEditForm(p => ({ ...p, semester: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {SEMESTER_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Section Letter</label>
                  <select
                    value={editForm.sectionName}
                    onChange={(e) => setEditForm(p => ({ ...p, sectionName: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  >
                    {SECTION_LETTERS.map(s => <option key={s} value={s}>Section {s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">Capacity</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={editForm.capacity}
                    onChange={(e) => setEditForm(p => ({ ...p, capacity: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer">
                  Save Section Details
                </button>
              </div>
            </form>

            {/* Manage Labs for this Section */}
            <div className="border-t border-zinc-800 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Manage Section Labs</h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLabName}
                  onChange={(e) => setNewLabName(e.target.value)}
                  placeholder="Add new lab name..."
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleAddLabToExisting(editingSection.id)}
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {(editingSection.labs || []).map(lab => (
                  <div key={lab.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs">
                    {editingLabId === lab.id ? (
                      <>
                        <input
                          type="text"
                          value={editingLabName}
                          onChange={(e) => setEditingLabName(e.target.value)}
                          className="flex-1 bg-zinc-900 border border-violet-500 rounded px-2 py-1 text-xs text-white"
                        />
                        <button type="button" onClick={() => handleRenameLab(editingSection.id, lab.id)} className="text-emerald-400 font-bold">Save</button>
                        <button type="button" onClick={() => setEditingLabId(null)} className="text-zinc-500">Cancel</button>
                      </>
                    ) : (
                      <>
                        <div>
                          <span className="text-zinc-100 font-medium">{lab.name}</span>
                          {lab._count?.allocations > 0 && (
                            <span className="ml-2 text-[10px] text-amber-400">({lab._count.allocations} allocated)</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => { setEditingLabId(lab.id); setEditingLabName(lab.name); }}
                            className="text-violet-400 hover:text-violet-300 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveLab(editingSection.id, lab.id)}
                            className="text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
