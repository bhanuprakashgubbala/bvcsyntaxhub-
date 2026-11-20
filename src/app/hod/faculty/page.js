'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  BookOpen, 
  Layers, 
  ShieldCheck, 
  Key, 
  Mail, 
  X, 
  Search, 
  Check, 
  Building2, 
  CheckSquare, 
  Square,
  Copy,
  Clock,
  Lock,
  Phone,
  UserCheck,
  UserX,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { STANDARD_DEPARTMENTS } from '@/lib/academicStructure';

export default function HodFacultyPage() {
  const [faculties, setFaculties] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedAllocationFilter, setSelectedAllocationFilter] = useState('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);

  // Modals
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);

  // Dedicated Checkbox-based Section Allocation Modal
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  const [allocationFaculty, setAllocationFaculty] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedSectionIds, setSelectedSectionIds] = useState([]);
  const [allocationSubmitting, setAllocationSubmitting] = useState(false);

  // Password Reset Reveal Modal
  const [resetModalData, setResetModalData] = useState(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  // New Faculty Form State
  const [newFaculty, setNewFaculty] = useState({
    fullName: '',
    email: '',
    phone: '',
    employeeId: '',
    department: 'CSE',
    designation: 'Assistant Professor',
    password: '',
    accountStatus: 'ACTIVE'
  });

  // Edit Faculty Form State
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    employeeId: '',
    department: 'CSE',
    designation: 'Assistant Professor'
  });

  // Load Faculty List and Academic Sections from DB
  const loadData = async () => {
    try {
      setLoading(true);
      const [facRes, secRes] = await Promise.all([
        fetch('/api/hod/faculty'),
        fetch('/api/hod/sections')
      ]);

      const facJson = await facRes.json();
      const secJson = await secRes.json();

      if (facJson.success) setFaculties(facJson.faculties || []);
      if (secJson.success) {
        setSections(secJson.sections || []);
        setSubjects(secJson.subjects || []);
        if (secJson.subjects?.length > 0 && !selectedSubjectId) {
          setSelectedSubjectId(secJson.subjects[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Registration of New Faculty
  const handleRegisterFaculty = async (e) => {
    e.preventDefault();
    if (!newFaculty.fullName.trim()) {
      setMessage({ type: 'error', text: 'Faculty Name is required.' });
      return;
    }

    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFaculty)
      });

      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Faculty ${newFaculty.fullName} registered successfully!` });
        setIsRegisterOpen(false);
        setNewFaculty({
          fullName: '',
          email: '',
          phone: '',
          employeeId: '',
          department: 'CSE',
          designation: 'Assistant Professor',
          password: '',
          accountStatus: 'ACTIVE'
        });
        loadData();

        if (json.temporaryPassword) {
          setResetModalData({
            name: json.faculty?.fullName,
            id: json.faculty?.employeeId || json.faculty?.phone || json.faculty?.email,
            password: json.temporaryPassword,
            isNew: true
          });
        }
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to register faculty.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error registering faculty.' });
    }
  };

  // Open Dedicated Checkbox Allocation Modal
  const handleOpenAllocationModal = (faculty) => {
    setAllocationFaculty(faculty);
    // Pre-populate with currently assigned section IDs
    const currentAssigned = (faculty.allocations || []).map(a => a.sectionId).filter(Boolean);
    setSelectedSectionIds(currentAssigned);

    // Default subject
    if (faculty.allocations?.length > 0) {
      setSelectedSubjectId(faculty.allocations[0].subjectId);
    } else if (subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id);
    }

    setIsAllocationModalOpen(true);
  };

  // Toggle Section Checkbox
  const toggleSectionCheckbox = (secId) => {
    setSelectedSectionIds(prev => 
      prev.includes(secId) 
        ? prev.filter(id => id !== secId) 
        : [...prev, secId]
    );
  };

  // Select / Deselect All Sections
  const handleToggleAllSections = () => {
    if (selectedSectionIds.length === sections.length) {
      setSelectedSectionIds([]);
    } else {
      setSelectedSectionIds(sections.map(s => s.id));
    }
  };

  // Confirm Allocation via Checkboxes
  const handleConfirmAllocation = async () => {
    if (!allocationFaculty) return;
    setAllocationSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch('/api/hod/allocations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facultyId: allocationFaculty.id,
          subjectId: selectedSubjectId || subjects[0]?.id,
          sectionIds: selectedSectionIds,
          academicYear: '2025-2026'
        })
      });

      const json = await res.json();
      if (json.success) {
        setMessage({ 
          type: 'success', 
          text: `Sections successfully updated for ${allocationFaculty.fullName}!` 
        });
        setIsAllocationModalOpen(false);
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update section allocations.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error connecting to server.' });
    } finally {
      setAllocationSubmitting(false);
    }
  };

  // Remove a Single Section Allocation Directly
  const handleRemoveAllocation = async (allocationId, secName) => {
    if (!confirm(`Remove allocation for section ${secName}?`)) return;

    try {
      const res = await fetch(`/api/hod/allocations?id=${allocationId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Section allocation ${secName} removed.` });
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to remove allocation.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error removing allocation.' });
    }
  };

  // Reset Faculty Password
  const handleResetPassword = async (faculty) => {
    if (!confirm(`Reset password for ${faculty.fullName}? A secure temporary password will be generated, requiring them to change it on their next login.`)) {
      return;
    }

    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: faculty.id, action: 'RESET_PASSWORD' })
      });
      const json = await res.json();
      if (json.success) {
        setResetModalData({
          name: faculty.fullName,
          id: faculty.employeeId || faculty.phone || faculty.email,
          password: json.temporaryPassword,
          isNew: false
        });
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to reset password.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error resetting password.' });
    }
  };

  // Toggle Account Active / Inactive
  const handleToggleAccountStatus = async (faculty) => {
    const current = faculty.accountStatus || 'ACTIVE';
    const actionText = current === 'ACTIVE' ? 'deactivate' : 'reactivate';
    if (!confirm(`Are you sure you want to ${actionText} the account for ${faculty.fullName}?`)) {
      return;
    }

    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: faculty.id, action: 'TOGGLE_STATUS' })
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Faculty account ${actionText}d successfully.` });
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update account status.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error updating account status.' });
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (faculty) => {
    setEditingFaculty(faculty);
    setEditForm({
      fullName: faculty.fullName || '',
      email: faculty.email || '',
      phone: faculty.phone || '',
      employeeId: faculty.employeeId || '',
      department: faculty.department || 'CSE',
      designation: faculty.designation || 'Assistant Professor'
    });
    setIsEditOpen(true);
  };

  // Save Edit
  const handleUpdateFaculty = async (e) => {
    e.preventDefault();
    if (!editingFaculty) return;

    try {
      const res = await fetch('/api/hod/faculty', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingFaculty.id,
          fullName: editForm.fullName,
          email: editForm.email,
          phone: editForm.phone,
          employeeId: editForm.employeeId,
          department: editForm.department,
          designation: editForm.designation
        })
      });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Faculty ${editForm.fullName} updated successfully!` });
        setIsEditOpen(false);
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to update faculty.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error updating faculty.' });
    }
  };

  // Delete Faculty Account
  const handleDeleteFaculty = async (id, name) => {
    if (!confirm(`Permanently remove ${name} from the department roster? All active allocations will be cleaned up.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/hod/faculty?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setMessage({ type: 'success', text: `Faculty member ${name} removed.` });
        loadData();
      } else {
        setMessage({ type: 'error', text: json.error || 'Failed to remove faculty.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error deleting faculty.' });
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedPwd(true);
    setTimeout(() => setCopiedPwd(false), 2000);
  };

  // Filter Faculties
  const filteredFaculties = faculties.filter((f) => {
    const matchesSearch = !searchTerm || 
      f.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.phone?.includes(searchTerm);

    const matchesDept = selectedDeptFilter === 'ALL' || f.department?.includes(selectedDeptFilter);
    const matchesAllocation = selectedAllocationFilter === 'ALL' || f.allocationStatus.toUpperCase() === selectedAllocationFilter;

    return matchesSearch && matchesDept && matchesAllocation;
  });

  const totalFaculties = filteredFaculties.length;
  const totalPages = Math.ceil(totalFaculties / pageSize) || 1;
  const paginatedFaculties = filteredFaculties.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-violet-400" />
            Faculty Registration & Section Allocation Records
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 mt-1">
            Department-wide faculty directory, dedicated checkbox-based section allocations, and secure credential management.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/hod/allocations"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-zinc-200 border border-zinc-700 transition-all"
          >
            <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Interactive Allocation Matrix</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsRegisterOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Faculty Member</span>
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

      {/* Faculty Records Table Container */}
      <div className="rounded-xl bg-[#13131c] border border-zinc-800/80 overflow-hidden shadow-lg space-y-4">
        {/* Table Controls Header */}
        <div className="p-5 border-b border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#151522]">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-400" />
              <span>Faculty Registration & Allocation Records Table</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                {totalFaculties} Faculty
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Manage faculty credentials, inspect assigned dynamic sections, and configure course allocations.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Name, ID, or Phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1b1b28] border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Department Filter */}
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-[#1b1b28] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
            >
              <option value="ALL">All Departments</option>
              {STANDARD_DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.code}>{d.code}</option>
              ))}
            </select>

            {/* Allocation Status Filter */}
            <select
              value={selectedAllocationFilter}
              onChange={(e) => setSelectedAllocationFilter(e.target.value)}
              className="bg-[#1b1b28] border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
            >
              <option value="ALL">All Allocation Status</option>
              <option value="ALLOCATED">Allocated</option>
              <option value="UNALLOCATED">Unallocated</option>
            </select>

            <button
              type="button"
              onClick={loadData}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs md:text-sm">
            <thead className="bg-[#181824] text-zinc-400 font-mono text-[11px] uppercase tracking-wider border-b border-zinc-800">
              <tr>
                <th className="py-3 px-4">S.No.</th>
                <th className="py-3 px-4">Faculty ID</th>
                <th className="py-3 px-4">Faculty Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Sections</th>
                <th className="py-3 px-4">Allocation Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-zinc-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-violet-400" />
                    <span>Loading faculty records...</span>
                  </td>
                </tr>
              ) : paginatedFaculties.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-zinc-500">
                    No faculty records found matching filters.
                  </td>
                </tr>
              ) : (
                paginatedFaculties.map((f, idx) => {
                  const sNo = (currentPage - 1) * pageSize + idx + 1;
                  const isAllocated = f.allocationStatus === 'Allocated';
                  const isInactive = f.accountStatus === 'INACTIVE';

                  return (
                    <tr 
                      key={f.id} 
                      className={`hover:bg-zinc-800/30 transition-colors ${isInactive ? 'opacity-50 bg-rose-950/10' : ''}`}
                    >
                      <td className="py-3.5 px-4 font-mono text-zinc-500 text-xs">
                        {String(sNo).padStart(2, '0')}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-violet-300">
                        {f.employeeId || (f.phone ? `FAC-${f.phone.slice(-4)}` : 'N/A')}
                        {f.phone && (
                          <div className="text-[10px] text-zinc-500 font-normal">{f.phone}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span>{f.fullName}</span>
                          <span className="text-[10px] text-zinc-400 font-normal">({f.designation})</span>
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3 text-zinc-500" />
                          <span>{f.email}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-zinc-800 text-zinc-200 border border-zinc-700">
                          {f.department || 'CSE'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {f.assignedSections && f.assignedSections.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 max-w-xs">
                            {f.assignedSections.map((secName, sIdx) => (
                              <span 
                                key={sIdx}
                                className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-violet-500/10 text-violet-300 border border-violet-500/30"
                              >
                                {secName}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-zinc-500 italic text-xs">None Assigned</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {isAllocated ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Allocated ({f.assignedSections.length})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <AlertCircle className="w-3 h-3 text-amber-400" />
                            <span>Unallocated</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Manage Allocation Checkbox Modal Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenAllocationModal(f)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/40 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                            title="Manage section allocations using checkboxes"
                          >
                            <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
                            <span>Allocate</span>
                          </button>

                          {/* Reset Password Button */}
                          <button
                            type="button"
                            onClick={() => handleResetPassword(f)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-all cursor-pointer"
                            title="Reset Password to secure temporary password"
                          >
                            <Key className="w-3.5 h-3.5 text-amber-400" />
                            <span>Reset</span>
                          </button>

                          {/* Edit Faculty Details */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(f)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-all cursor-pointer"
                            title="Edit Faculty Profile"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Edit</span>
                          </button>

                          {/* Deactivate / Reactivate Toggle */}
                          <button
                            type="button"
                            onClick={() => handleToggleAccountStatus(f)}
                            className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                              isInactive
                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                            }`}
                            title={isInactive ? 'Reactivate Account' : 'Deactivate Account'}
                          >
                            {isInactive ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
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
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalFaculties)} of {totalFaculties} faculty
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-200 transition-colors cursor-pointer flex items-center gap-1"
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
                className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-200 transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: DEDICATED CHECKBOX FACULTY ALLOCATION (4-STEP WORKFLOW) */}
      {isAllocationModalOpen && allocationFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-[#12121c] border border-violet-500/40 rounded-2xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-violet-400" />
                  <span>Dedicated Checkbox Faculty Allocation</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Allocate courses and dynamic sections for <strong className="text-white">{allocationFaculty.fullName}</strong>
                </p>
              </div>
              <button onClick={() => setIsAllocationModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1: Faculty Member Details Box */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-violet-400 font-mono">Step 1 • Selected Faculty</span>
                <h4 className="text-sm font-bold text-white mt-0.5">{allocationFaculty.fullName}</h4>
                <p className="text-zinc-400 font-mono mt-0.5">{allocationFaculty.email} • {allocationFaculty.employeeId}</p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase font-bold text-zinc-500 font-mono">Current Status</span>
                <div className="mt-0.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    allocationFaculty.allocationStatus === 'Allocated' 
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' 
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}>
                    {allocationFaculty.allocationStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Step 2: Subject / Lab Course Selection */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                <span>Step 2 • Select Lab Subject to Teach *</span>
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Step 3: Available Sections Dynamically Loaded from DB with Checkboxes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Step 3 • Check Available Dynamic Sections ({sections.length}) *</span>
                </label>
                <button
                  type="button"
                  onClick={handleToggleAllSections}
                  className="text-xs text-violet-400 hover:text-violet-300 underline font-semibold cursor-pointer"
                >
                  {selectedSectionIds.length === sections.length ? 'Deselect All' : 'Select All Sections'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto p-1">
                {sections.map((sec) => {
                  const isChecked = selectedSectionIds.includes(sec.id);
                  return (
                    <div
                      key={sec.id}
                      onClick={() => toggleSectionCheckbox(sec.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all select-none ${
                        isChecked
                          ? 'bg-violet-950/50 border-violet-500 shadow-md text-white'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                          isChecked 
                            ? 'bg-violet-600 border-violet-500 text-white' 
                            : 'border-zinc-600 bg-zinc-800'
                        }`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-bold font-mono text-zinc-100">{sec.name}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{sec.semester}</p>
                        </div>
                      </div>

                      {isChecked && (
                        <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          ASSIGNED
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Currently Active Allocations (with Remove Section Option) */}
            {allocationFaculty.allocations && allocationFaculty.allocations.length > 0 && (
              <div className="pt-2 border-t border-zinc-800">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
                  Existing Class Allocations (Click cross to unassign):
                </span>
                <div className="flex flex-wrap gap-2">
                  {allocationFaculty.allocations.map((alloc) => (
                    <div 
                      key={alloc.id}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-200"
                    >
                      <span className="font-mono font-bold text-violet-300">{alloc.section?.name}</span>
                      <span className="text-zinc-500">•</span>
                      <span className="text-[11px] text-zinc-400">{alloc.subject?.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAllocation(alloc.id, alloc.section?.name)}
                        className="text-zinc-500 hover:text-rose-400 ml-1"
                        title="Remove section assignment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Action Footer with "Confirm Allocation" Button */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
              <span className="text-xs text-zinc-400 font-mono">
                {selectedSectionIds.length} section(s) marked for assignment
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAllocationModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={allocationSubmitting}
                  onClick={handleConfirmAllocation}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all cursor-pointer disabled:opacity-50"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>{allocationSubmitting ? 'Saving...' : 'Confirm Allocation'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTER NEW FACULTY MEMBER */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-violet-400" />
                  <span>Register Faculty Member</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Faculty login uses official phone number or institutional email</p>
              </div>
              <button onClick={() => setIsRegisterOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterFaculty} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Faculty Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. B. V. Raman"
                    value={newFaculty.fullName}
                    onChange={(e) => setNewFaculty({ ...newFaculty, fullName: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Faculty ID / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={newFaculty.phone}
                    onChange={(e) => {
                      const ph = e.target.value.replace(/\D/g, '');
                      setNewFaculty({
                        ...newFaculty,
                        phone: ph,
                        email: ph.length === 10 ? `${ph}@bvcgroup.in` : newFaculty.email,
                        employeeId: ph.length === 10 ? `FAC-${ph.slice(-4)}` : newFaculty.employeeId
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
                    placeholder="faculty@bvcgroup.in"
                    value={newFaculty.email}
                    onChange={(e) => setNewFaculty({ ...newFaculty, email: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. FAC-CSE-101"
                    value={newFaculty.employeeId}
                    onChange={(e) => setNewFaculty({ ...newFaculty, employeeId: e.target.value.toUpperCase() })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Department / Branch *
                  </label>
                  <select
                    value={newFaculty.department}
                    onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  >
                    {STANDARD_DEPARTMENTS.map((d) => (
                      <option key={d.code} value={d.code}>{d.code} - {d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Designation
                  </label>
                  <select
                    value={newFaculty.designation}
                    onChange={(e) => setNewFaculty({ ...newFaculty, designation: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  >
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Professor">Professor</option>
                    <option value="Head of Department">Head of Department</option>
                    <option value="Lab Assistant">Lab Assistant</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Initial Password (Optional: Leave blank to auto-generate secure password)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Leave blank for auto Bvc#<HEX>!"
                  value={newFaculty.password}
                  onChange={(e) => setNewFaculty({ ...newFaculty, password: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsRegisterOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md"
                >
                  Register Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT FACULTY PROFILE */}
      {isEditOpen && editingFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121c] border border-zinc-700 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Edit Faculty Details</span>
              </h3>
              <button onClick={() => setIsEditOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateFaculty} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  College Email
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Department
                  </label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  >
                    {STANDARD_DEPARTMENTS.map((d) => (
                      <option key={d.code} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="w-full bg-[#1b1b28] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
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

      {/* MODAL 4: TEMPORARY PASSWORD REVEAL (1-TIME COPY) */}
      {resetModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#12121c] border border-emerald-500/40 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {resetModalData.isNew ? 'New Faculty Account' : 'Temporary Password Generated'}
                </h3>
                <p className="text-xs text-zinc-400">Credentials for login access</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-500 font-mono">Faculty Name:</span>
                <span className="text-zinc-200 font-bold">{resetModalData.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-500 font-mono">Login Identifier:</span>
                <span className="text-violet-300 font-mono font-bold">{resetModalData.id}</span>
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
                This temporary password is encrypted in the database and will <strong>never be shown again</strong>. Faculty member must set their permanent password upon logging in.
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
