'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Layers, 
  Users, 
  Plus, 
  GraduationCap, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  BookOpen,
  Key,
  RefreshCw,
  Edit3,
  Trash2,
  ShieldAlert,
  Copy,
  Check,
  X,
  Filter,
  Building2,
  Sparkles,
  Clock,
  Lock,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  AlertTriangle
} from 'lucide-react';
import { 
  STANDARD_DEPARTMENTS, 
  ACADEMIC_YEARS, 
  STANDARD_SECTIONS, 
  generateDynamicSectionName 
} from '@/lib/academicStructure';

export default function HodSectionsPage() {
  // Data States
  const [departments, setDepartments] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [passwordStatusFilter, setPasswordStatusFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);

  // Modals
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isEnrollStudentOpen, setIsEnrollStudentOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  // Password Reset Reveal Modal
  const [resetModalData, setResetModalData] = useState(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  // Form States
  const [newDeptForm, setNewDeptForm] = useState({ code: '', name: '' });
  const [newSectionForm, setNewSectionForm] = useState({
    branch: 'CSE',
    academicYear: 'First Year',
    section: 'A',
    semester: 'I/II Semester'
  });
  const [newStudentForm, setNewStudentForm] = useState({
    fullName: '',
    rollNumber: '',
    email: '',
    branch: 'CSE',
    academicYear: 'First Year',
    section: 'A',
    password: '',
    phone: ''
  });

  // Load Sections and Departments
  const loadAcademicData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/hod/sections');
      const json = await res.json();
      if (json.success) {
        setDepartments(json.departments || []);
        setSections(json.sections || []);
      }
    } catch (err) {
      console.error('Error loading academic data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load Students with filters
  const loadStudents = async () => {
    try {
      setStudentsLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.set('search', searchTerm);
      if (selectedBranch !== 'ALL') params.set('branch', selectedBranch);
      if (selectedYear !== 'ALL') params.set('academicYear', selectedYear);
      if (selectedSectionId) params.set('sectionId', selectedSectionId);
      params.set('limit', '100');

      const res = await fetch(`/api/hod/students?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setStudents(json.students || []);
      }
    } catch (err) {
      console.error('Error loading students:', err);
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    loadAcademicData();
  }, []);

  useEffect(() => {
    loadStudents();
    setCurrentPage(1);
  }, [searchTerm, selectedBranch, selectedYear, selectedSectionId]);

  // Create New Department
  // Create New Department
  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!newDeptForm.code || !newDeptForm.name) {
      setMessage({ type: 'error', text: 'Department code and full name are required.' });
      return;
    }

    try {
      const formattedCode = newDeptForm.code.toUpperCase().trim();
      const res = await fetch('/api/hod/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'department',
          code: formattedCode,
          name: newDeptForm.name.trim()
        })
      });
      const json = await res.json();
      if (json.success) {
        const createdCode = json.department?.code || formattedCode;
        setMessage({ 
          type: 'success', 
          text: `Branch ${createdCode} registered successfully! ${json.createdSections?.length ? `Dynamic sections generated: ${json.createdSections.map(s => s.name).join(', ')}` : 'Added to active queues.'}` 
        });
        setIsAddDeptOpen(false);
        setNewDeptForm({ code: '', name: '' });
        setSelectedBranch(createdCode);
        await loadAcademicData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to create department.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error creating department.' });
    }
  };

  // Create New Section with Dynamic Formula
  const handleCreateSection = async (e) => {
    e.preventDefault();
    const dynamicName = generateDynamicSectionName(
      newSectionForm.academicYear,
      newSectionForm.branch,
      newSectionForm.section
    );

    try {
      const res = await fetch('/api/hod/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'section',
          branch: newSectionForm.branch,
          academicYear: newSectionForm.academicYear,
          section: newSectionForm.section,
          semester: newSectionForm.semester
        })
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Section ${json.dynamicSectionName || dynamicName} created and ready in the queue!` });
        setIsAddSectionOpen(false);
        setSelectedBranch(newSectionForm.branch);
        await loadAcademicData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to create section.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error creating section.' });
    }
  };

  // Fast Quick-Open Add Section for a Certain Branch
  const handleOpenAddSectionForBranch = (branchCode, defaultYear = 'First Year') => {
    const targetBranch = branchCode || (selectedBranch !== 'ALL' ? selectedBranch : (departments[0]?.code || 'CSE'));
    
    // Auto-calculate the next available section letter for this branch & year
    const yrPrefix = defaultYear.includes('First') ? 'I-' :
      defaultYear.includes('Second') ? 'II-' :
      defaultYear.includes('Third') ? 'III-' : 'IV-';

    const existingInYear = sections.filter(s => {
      const matchBranch = s.department?.code === targetBranch || s.name?.includes(targetBranch);
      const matchYear = s.academicYear === defaultYear || s.name?.startsWith(yrPrefix);
      return matchBranch && matchYear;
    });

    const usedLetters = existingInYear.map(s => {
      const parts = s.name.split('-');
      return parts[parts.length - 1]?.trim().toUpperCase();
    });

    const candidateLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLetter = candidateLetters.find(l => !usedLetters.includes(l)) || 'A';

    const sem = defaultYear.includes('First') ? 'I/II Semester' :
      defaultYear.includes('Second') ? 'IV Semester (2-2)' :
      defaultYear.includes('Third') ? 'VI Semester (3-2)' : 'VIII Semester (4-2)';

    setNewSectionForm({
      branch: targetBranch,
      academicYear: defaultYear,
      section: nextLetter,
      semester: sem
    });
    setIsAddSectionOpen(true);
  };

  // Quick switch of Year in Add Section Modal with auto next-letter calculation
  const handleSelectYearInForm = (yrLabel) => {
    const yrPrefix = yrLabel.includes('First') ? 'I-' :
      yrLabel.includes('Second') ? 'II-' :
      yrLabel.includes('Third') ? 'III-' : 'IV-';

    const existingInYear = sections.filter(s => {
      const matchBranch = s.department?.code === newSectionForm.branch || s.name?.includes(newSectionForm.branch);
      const matchYear = s.academicYear === yrLabel || s.name?.startsWith(yrPrefix);
      return matchBranch && matchYear;
    });

    const usedLetters = existingInYear.map(s => {
      const parts = s.name.split('-');
      return parts[parts.length - 1]?.trim().toUpperCase();
    });

    const candidateLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLetter = candidateLetters.find(l => !usedLetters.includes(l)) || newSectionForm.section || 'A';

    const sem = yrLabel.includes('First') ? 'I/II Semester' :
      yrLabel.includes('Second') ? 'IV Semester (2-2)' :
      yrLabel.includes('Third') ? 'VI Semester (3-2)' : 'VIII Semester (4-2)';

    setNewSectionForm(prev => ({
      ...prev,
      academicYear: yrLabel,
      semester: sem,
      section: nextLetter
    }));
  };

  // Delete Empty Section
  const handleDeleteSection = async (sectionId, sectionName) => {
    if (!confirm(`Are you sure you want to remove section ${sectionName}? This will only proceed if no students or tasks are assigned.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/hod/sections?id=${sectionId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Section ${sectionName} removed successfully.` });
        if (selectedSectionId === sectionId) setSelectedSectionId('');
        loadAcademicData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Could not delete section.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error deleting section.' });
    }
  };

  // Enroll Individual Student
  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!newStudentForm.fullName || !newStudentForm.rollNumber) {
      setMessage({ type: 'error', text: 'Please fill in Student Name and Register Number.' });
      return;
    }

    try {
      const res = await fetch('/api/hod/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudentForm)
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ 
          type: 'success', 
          text: `Student ${newStudentForm.fullName} enrolled in ${json.student?.section?.name || 'assigned section'}!` 
        });
        setIsEnrollStudentOpen(false);
        setNewStudentForm({
          fullName: '',
          rollNumber: '',
          email: '',
          branch: 'CSE',
          academicYear: 'First Year',
          section: 'A',
          password: '',
          phone: ''
        });
        loadAcademicData();
        loadStudents();

        // Show temporary password if generated
        if (json.temporaryPassword) {
          setResetModalData({
            name: json.student?.fullName,
            roll: json.student?.rollNumber,
            password: json.temporaryPassword,
            isNew: true
          });
        }
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to enroll student.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error enrolling student.' });
    }
  };

  // Trigger Password Reset for Student
  const handleResetPassword = async (student) => {
    if (!confirm(`Reset login password for ${student.fullName} (${student.rollNumber})? A secure temporary password will be generated, requiring them to change it upon first login.`)) {
      return;
    }

    try {
      const res = await fetch('/api/hod/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: student.id, action: 'RESET_PASSWORD' })
      });
      const json = await res.json();
      if (json.success) {
        setResetModalData({
          name: student.fullName,
          roll: student.rollNumber,
          password: json.temporaryPassword,
          isNew: false
        });
        loadStudents();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to reset password.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error resetting password.' });
    }
  };

  // Toggle Student Account Status (Active / Inactive)
  const handleToggleAccountStatus = async (student) => {
    const current = student.accountStatus || 'ACTIVE';
    const actionText = current === 'ACTIVE' ? 'deactivate' : 'reactivate';
    if (!confirm(`Are you sure you want to ${actionText} the account for ${student.fullName}?`)) {
      return;
    }

    try {
      const res = await fetch('/api/hod/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: student.id, action: 'TOGGLE_STATUS' })
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Student account ${actionText}d successfully.` });
        loadStudents();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update account status.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error updating account status.' });
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setIsEditStudentOpen(true);
  };

  // Submit Student Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      const res = await fetch('/api/hod/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingStudent.id,
          fullName: editingStudent.fullName,
          rollNumber: editingStudent.rollNumber,
          email: editingStudent.email,
          sectionId: editingStudent.sectionId,
          phone: editingStudent.phone
        })
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Student details updated.` });
        setIsEditStudentOpen(false);
        setEditingStudent(null);
        loadStudents();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update student.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error saving edits.' });
    }
  };

  // Copy Password to Clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedPwd(true);
    setTimeout(() => setCopiedPwd(false), 2000);
  };

  // Filtered Students
  const filteredStudents = students.filter(st => {
    if (passwordStatusFilter === 'ALL') return true;
    return st.passwordStatus === passwordStatusFilter;
  });

  // Pagination calculation
  const totalStudents = filteredStudents.length;
  const totalPages = Math.ceil(totalStudents / pageSize) || 1;
  const paginatedStudents = filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Computed preview of dynamic section name for Add Section modal
  const computedNewSectionName = generateDynamicSectionName(
    newSectionForm.academicYear,
    newSectionForm.branch,
    newSectionForm.section
  );

  // Computed preview of dynamic section name for Enroll Student modal
  const computedStudentSectionName = generateDynamicSectionName(
    newStudentForm.academicYear,
    newStudentForm.branch,
    newStudentForm.section
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-violet-400" />
            Dynamic College Sections & Student Directory
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 mt-1">
            College-wide branch management (CSE, IT, CSM, CAD, ECE, EEE, MECH, CIVIL), dynamic section naming ({'{Year}-{Branch}-{Section}'}), and secure student roster.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setIsAddDeptOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-zinc-700 transition-all cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>+ Add Branch</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAddSectionForBranch(selectedBranch !== 'ALL' ? selectedBranch : 'CSE')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-xs font-semibold text-violet-300 border border-violet-500/40 transition-all cursor-pointer shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>+ Add Section {selectedBranch !== 'ALL' ? `to ${selectedBranch}` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsEnrollStudentOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll Student</span>
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {message && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs md:text-sm ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          <div className="flex items-center gap-2.5">
            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* College Branches / Departments Pill Filter Bar */}
      <div className="p-4 rounded-xl bg-[#12121c] border border-zinc-800/80 shadow-md">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Building2 className="w-3.5 h-3.5 text-violet-400" />
            <span>College Branches ({departments.length})</span>
          </div>
          
          <div className="flex items-center gap-2">
            {selectedBranch !== 'ALL' && (
              <button
                type="button"
                onClick={() => handleOpenAddSectionForBranch(selectedBranch)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 flex items-center gap-1 shadow-sm"
                title={`Quick add new section to ${selectedBranch}`}
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ Add Section to {selectedBranch}</span>
              </button>
            )}
            <span className="text-[11px] text-zinc-500 font-mono hidden sm:inline">Click + on any branch to add section</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedBranch('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedBranch === 'ALL'
                ? 'bg-violet-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                : 'bg-zinc-800/70 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            All Branches
          </button>
          {departments.map((dept) => {
            const target = dept.code.toUpperCase().trim();
            const isTarget = selectedBranch.toUpperCase().trim() === target;
            const branchSectionCount = sections.filter(s => {
              const dCode = String(s.department?.code || '').toUpperCase().trim();
              const secName = String(s.name || '').toUpperCase().trim();
              return dCode === target || secName.includes(`-${target}-`) || (target === 'CSE' && secName.startsWith('CSE-'));
            }).length;
            
            return (
              <div
                key={dept.id}
                onClick={() => setSelectedBranch(dept.code)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                  isTarget
                    ? 'bg-violet-600 text-white border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                    : 'bg-zinc-900/90 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                }`}
                title={dept.name}
              >
                <span>{dept.code}</span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  ({branchSectionCount})
                </span>
                
                {/* Fast 1-Click + Button on Every Branch Pill */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenAddSectionForBranch(dept.code);
                  }}
                  className={`ml-1 px-1.5 py-0.5 rounded text-[11px] font-extrabold transition-all cursor-pointer flex items-center justify-center leading-none ${
                    isTarget 
                      ? 'bg-white/20 hover:bg-emerald-400 hover:text-black text-white' 
                      : 'bg-zinc-800 hover:bg-emerald-500 hover:text-black text-emerald-400'
                  }`}
                  title={`Fast Add Section to ${dept.code}`}
                >
                  +
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Sections Grid */}
      <div>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
              <Layers className="w-4 h-4 text-violet-400" />
              <span>
                Active Academic Sections {selectedBranch !== 'ALL' ? `(${selectedBranch})` : `(${sections.length})`}
              </span>
              {selectedSectionId && (
                <span className="text-xs font-normal text-violet-400 cursor-pointer underline ml-2" onClick={() => setSelectedSectionId('')}>
                  (Clear filter)
                </span>
              )}
            </h3>
            
            {/* Quick Add Section Button in Section Header */}
            <button
              type="button"
              onClick={() => handleOpenAddSectionForBranch(selectedBranch !== 'ALL' ? selectedBranch : 'CSE')}
              className="ml-2 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-xs font-bold text-violet-300 border border-violet-500/40 transition-all cursor-pointer shadow-sm"
              title={`Quickly add a section ${selectedBranch !== 'ALL' ? `to ${selectedBranch}` : ''}`}
            >
              <Plus className="w-3.5 h-3.5 text-violet-400" />
              <span>+ Add Section {selectedBranch !== 'ALL' ? `to ${selectedBranch}` : ''}</span>
            </button>
          </div>
          <span className="text-xs text-zinc-500 font-mono">Format: {'{YearRoman}-{Branch}-{Section}'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {sections
            .filter(s => {
              if (selectedBranch === 'ALL') return true;
              const target = selectedBranch.toUpperCase().trim();
              const dCode = String(s.department?.code || '').toUpperCase().trim();
              const secName = String(s.name || '').toUpperCase().trim();
              return dCode === target || secName.includes(`-${target}-`) || (target === 'CSE' && secName.startsWith('CSE-'));
            })
            .map((sec) => {
              const isSelected = selectedSectionId === sec.id;
              const hasNoStudents = (sec._count?.students || 0) === 0 && (sec._count?.tasks || 0) === 0;

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionId(isSelected ? '' : sec.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative group select-none ${
                    isSelected
                      ? 'bg-violet-950/40 border-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                      : 'bg-[#13131c] border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-violet-400 px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20">
                      {sec.academicYear}
                    </span>
                    {hasNoStudents && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSection(sec.id, sec.name);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition-opacity"
                        title="Delete empty section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h4 className="text-lg font-extrabold text-white mt-2 font-mono tracking-tight">{sec.name}</h4>
                  <p className="text-[11px] text-zinc-400 truncate">{sec.semester}</p>

                  <div className="flex items-center justify-between mt-3 text-xs pt-2 border-t border-zinc-800/60 font-mono">
                    <span className="text-zinc-500 text-[11px]">Enrolled:</span>
                    <span className="font-bold text-violet-300">
                      {sec._count?.students || 0} students
                    </span>
                  </div>
                </div>
              );
            })}

          {/* Quick Add Section Dashed Card Inside the Grid */}
          <div
            onClick={() => handleOpenAddSectionForBranch(selectedBranch !== 'ALL' ? selectedBranch : 'CSE')}
            className="p-4 rounded-xl border-2 border-dashed border-violet-500/40 hover:border-violet-400 bg-violet-950/10 hover:bg-violet-950/30 transition-all cursor-pointer flex flex-col items-center justify-center text-center group min-h-[130px]"
            title={`Click to quickly add a new section in ${selectedBranch !== 'ALL' ? selectedBranch : 'this branch'}`}
          >
            <div className="w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 group-hover:scale-110 group-hover:bg-violet-600/40 transition-all mb-2">
              <Plus className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold text-violet-300 group-hover:text-white transition-colors">
              + Add Section {selectedBranch !== 'ALL' ? `to ${selectedBranch}` : ''}
            </h4>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {selectedBranch !== 'ALL' ? `Quick-create in ${selectedBranch}` : 'Quick-create dynamic section'}
            </p>
          </div>
        </div>
      </div>

      {/* Student Registration Records Table */}
      <div className="rounded-xl bg-[#13131c] border border-zinc-800/80 overflow-hidden shadow-lg space-y-4">
        {/* Table Controls & Filter Header */}
        <div className="p-5 border-b border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151522]">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-violet-400" />
              <span>Student Registration Records Table</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                {totalStudents} registered
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Comprehensive student records with password security status, branch allocation, and account controls.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Roll No or Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1b1b28] border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Academic Year Filter */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-[#1b1b28] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
            >
              <option value="ALL">All Years</option>
              <option value="First Year">First Year (I)</option>
              <option value="Second Year">Second Year (II)</option>
              <option value="Third Year">Third Year (III)</option>
              <option value="Fourth Year">Fourth Year (IV)</option>
            </select>

            {/* Password Status Filter */}
            <select
              value={passwordStatusFilter}
              onChange={(e) => setPasswordStatusFilter(e.target.value)}
              className="bg-[#1b1b28] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
            >
              <option value="ALL">All Password Status</option>
              <option value="INITIAL_PENDING">Initial Password Pending</option>
              <option value="PASSWORD_CHANGED">Password Changed</option>
              <option value="RESET_REQUIRED">Reset Required</option>
            </select>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={loadStudents}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh student list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${studentsLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* The Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-[#181824] text-zinc-400 font-mono text-[11px] uppercase tracking-wider border-b border-zinc-800">
              <tr>
                <th className="py-3 px-4">S.No.</th>
                <th className="py-3 px-4">Register Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4">Academic Year</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Password Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-sans">
              {studentsLoading ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-zinc-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-violet-400" />
                    <span>Loading student records...</span>
                  </td>
                </tr>
              ) : paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-zinc-500">
                    No student records matching current filters.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((st, idx) => {
                  const sNo = (currentPage - 1) * pageSize + idx + 1;
                  const isPending = st.passwordStatus === 'INITIAL_PENDING';
                  const isChanged = st.passwordStatus === 'PASSWORD_CHANGED';
                  const isResetReq = st.passwordStatus === 'RESET_REQUIRED';
                  const isInactive = st.accountStatus === 'INACTIVE';

                  return (
                    <tr 
                      key={st.id} 
                      className={`hover:bg-zinc-800/30 transition-colors ${isInactive ? 'opacity-50 bg-rose-950/10' : ''}`}
                    >
                      <td className="py-3.5 px-4 font-mono text-zinc-500 text-xs">
                        {String(sNo).padStart(2, '0')}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-violet-300">
                        {st.rollNumber}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{st.fullName}</div>
                        <div className="text-[11px] text-zinc-400 font-mono truncate max-w-[200px]">
                          {st.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-medium text-zinc-300">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-zinc-800 text-zinc-200 border border-zinc-700">
                          {st.department || 'CSE'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-zinc-300 font-mono">
                        {st.batchYear || '2025-2026'}
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-violet-500/10 text-violet-300 border border-violet-500/30 shadow-sm">
                          {st.sectionName}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isChanged && (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>Password Changed</span>
                            </span>
                            {st.passwordChangedAt && (
                              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                                {new Date(st.passwordChangedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )}

                        {isPending && (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                              <Clock className="w-3 h-3 text-amber-400" />
                              <span>Initial Password Pending</span>
                            </span>
                            <p className="text-[10px] text-zinc-500 mt-0.5">Change required on login</p>
                          </div>
                        )}

                        {isResetReq && (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                              <Lock className="w-3 h-3 text-rose-400" />
                              <span>Reset Required</span>
                            </span>
                            <p className="text-[10px] text-zinc-500 mt-0.5">HOD initiated reset</p>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Reset Password Button */}
                          <button
                            type="button"
                            onClick={() => handleResetPassword(st)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-violet-600/30 text-zinc-200 hover:text-violet-200 border border-zinc-700 hover:border-violet-500/40 text-xs font-semibold transition-all cursor-pointer"
                            title="Reset Password to secure temporary password"
                          >
                            <Key className="w-3.5 h-3.5 text-violet-400" />
                            <span>Reset</span>
                          </button>

                          {/* Edit Student Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(st)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-all cursor-pointer"
                            title="Edit Student Details"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Edit</span>
                          </button>

                          {/* Deactivate / Reactivate Toggle */}
                          <button
                            type="button"
                            onClick={() => handleToggleAccountStatus(st)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                              isInactive
                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                            }`}
                            title={isInactive ? 'Reactivate Account' : 'Deactivate Account'}
                          >
                            {isInactive ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                            <span>{isInactive ? 'Activate' : 'Suspend'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400 bg-[#12121c]">
            <div>
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalStudents)} of {totalStudents} students
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-200 transition-colors cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <span className="font-mono text-zinc-300 px-2 font-bold">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-200 transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD DEPARTMENT / BRANCH */}
      {isAddDeptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-violet-400" />
                <span>Create New College Department / Branch</span>
              </h3>
              <button onClick={() => setIsAddDeptOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Branch Code * (e.g. CSM, CAD, IT, ECE)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CSM"
                  value={newDeptForm.code}
                  onChange={(e) => setNewDeptForm({ ...newDeptForm, code: e.target.value.toUpperCase() })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Department Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Science and Engineering (AI & ML)"
                  value={newDeptForm.name}
                  onChange={(e) => setNewDeptForm({ ...newDeptForm, name: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddDeptOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD DYNAMIC SECTION */}
      {isAddSectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>Create Dynamic Section for {newSectionForm.branch}</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Calculated dynamically via {'{YearRoman}-{BranchCode}-{SectionLetter}'}</p>
              </div>
              <button onClick={() => setIsAddSectionOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Real-time Dynamic Section Preview Pill */}
            <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-500/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-violet-300 font-mono tracking-wider">
                  Target Branch: <span className="text-white underline">{newSectionForm.branch}</span> • Computed Section Display
                </span>
                <div className="text-2xl font-black text-white font-mono mt-0.5 flex items-center gap-2">
                  <span>{computedNewSectionName}</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                ● Auto Generated
              </span>
            </div>

            <form onSubmit={handleCreateSection} className="space-y-4">
              {/* Branch Selection with Quick Chips */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                    1. Select Branch / Department *
                  </label>
                  <span className="text-[10px] text-zinc-500 font-mono">1-click fast select</span>
                </div>

                {/* Quick Branch Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 mb-2">
                  {departments.slice(0, 8).map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setNewSectionForm(prev => ({ ...prev, branch: d.code }));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                        newSectionForm.branch === d.code
                          ? 'bg-violet-600 text-white border-violet-500 shadow-sm'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                      }`}
                    >
                      {d.code}
                    </button>
                  ))}
                </div>

                <select
                  value={newSectionForm.branch}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, branch: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500 font-semibold"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.code}>{d.code} - {d.name}</option>
                  ))}
                </select>
              </div>

              {/* Academic Year Quick Selection */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  2. Academic Year *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                  {ACADEMIC_YEARS.map((y) => {
                    const isSelected = newSectionForm.academicYear === y.label;
                    return (
                      <button
                        key={y.roman}
                        type="button"
                        onClick={() => handleSelectYearInForm(y.label)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-violet-600/30 text-white border-violet-500 shadow-sm'
                            : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                        }`}
                      >
                        <div className="text-xs font-bold">{y.roman} Year</div>
                        <div className="text-[10px] opacity-75">{y.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section Letter Quick Chips */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  3. Section Letter * (Quick-Select)
                </label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-2">
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((letter) => {
                    const isSelected = newSectionForm.section === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => setNewSectionForm({ ...newSectionForm, section: letter })}
                        className={`w-10 h-10 rounded-xl font-bold font-mono text-sm transition-all cursor-pointer border flex items-center justify-center ${
                          isSelected
                            ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Semester Label */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  4. Semester Label
                </label>
                <input
                  type="text"
                  value={newSectionForm.semester}
                  onChange={(e) => setNewSectionForm({ ...newSectionForm, semester: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  placeholder="e.g. I/II Semester, IV Semester (2-2)"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddSectionOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Confirm & Create {computedNewSectionName}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ENROLL NEW INDIVIDUAL STUDENT */}
      {isEnrollStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-violet-400" />
                  <span>Enroll New Student Account</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Assigned to dynamic section with secure temporary credentials</p>
              </div>
              <button onClick={() => setIsEnrollStudentOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Dynamic Section Assignment Preview */}
            <div className="p-3.5 rounded-xl bg-violet-950/30 border border-violet-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-violet-400 uppercase tracking-wider font-bold">Target Dynamic Section</span>
                <p className="text-lg font-black text-white font-mono">{computedStudentSectionName}</p>
              </div>
              <span className="text-[11px] text-zinc-400 font-mono">Auto creates section if not existing</span>
            </div>

            <form onSubmit={handleEnrollStudent} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M. Rajesh Kumar"
                    value={newStudentForm.fullName}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, fullName: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Register Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 25221A0501"
                    value={newStudentForm.rollNumber}
                    onChange={(e) => {
                      const roll = e.target.value.toUpperCase();
                      setNewStudentForm({
                        ...newStudentForm,
                        rollNumber: roll,
                        email: roll ? `${roll.toLowerCase()}@bvcgroup.in` : newStudentForm.email
                      });
                    }}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    College Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="25221A0501@bvcgroup.in"
                    value={newStudentForm.email}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={newStudentForm.phone}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, phone: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Branch *
                  </label>
                  <select
                    value={newStudentForm.branch}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, branch: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Academic Year *
                  </label>
                  <select
                    value={newStudentForm.academicYear}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, academicYear: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  >
                    {ACADEMIC_YEARS.map((y) => (
                      <option key={y.roman} value={y.label}>{y.label} ({y.roman})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Section Letter *
                  </label>
                  <select
                    value={newStudentForm.section}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, section: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500 font-mono font-bold"
                  >
                    {STANDARD_SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>Section {sec}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Initial Password (Leave blank to auto-generate secure password)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leave blank for auto Bvc#<HEX>!"
                  value={newStudentForm.password}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                />
                <p className="text-[11px] text-zinc-500 mt-1">Student will be required to change this password on their first login.</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEnrollStudentOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md"
                >
                  Enroll Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: EDIT STUDENT DETAILS */}
      {isEditStudentOpen && editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Edit Student Profile</span>
              </h3>
              <button onClick={() => setIsEditStudentOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editingStudent.fullName}
                  onChange={(e) => setEditingStudent({ ...editingStudent, fullName: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Register Number
                </label>
                <input
                  type="text"
                  required
                  value={editingStudent.rollNumber}
                  onChange={(e) => setEditingStudent({ ...editingStudent, rollNumber: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 font-mono font-bold focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  College Email
                </label>
                <input
                  type="email"
                  required
                  value={editingStudent.email}
                  onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Assigned Section
                </label>
                <select
                  value={editingStudent.sectionId || ''}
                  onChange={(e) => setEditingStudent({ ...editingStudent, sectionId: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500 font-mono"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.semester})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditStudentOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: TEMPORARY PASSWORD REVEAL (1-TIME VIEW WITH COPY) */}
      {resetModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121c] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {resetModalData.isNew ? 'New Account Credentials' : 'Temporary Password Generated'}
                </h3>
                <p className="text-xs text-zinc-400">Share securely with the student</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-500 font-mono">Student Name:</span>
                <span className="text-zinc-200 font-bold">{resetModalData.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-500 font-mono">Register Number:</span>
                <span className="text-violet-300 font-mono font-bold">{resetModalData.roll}</span>
              </div>
              <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono block">Temporary Password</span>
                  <span className="font-mono text-base font-black text-white tracking-wider select-all">
                    {resetModalData.password}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(resetModalData.password)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  {copiedPwd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPwd ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2 text-xs text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                This temporary password is encrypted in the database and will <strong>never be shown again</strong>. Student must set a new password on their first login.
              </span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setResetModalData(null)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Close & Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
