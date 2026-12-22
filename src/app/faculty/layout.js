'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Building2, 
  Users, 
  Layers, 
  FileText, 
  GraduationCap, 
  LogOut, 
  LayoutDashboard,
  CheckCircle2,
  PlusCircle,
  Award,
  Bell,
  CheckCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  X,
  Menu,
  MoreVertical,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const navItems = [
  { name: 'Faculty Dashboard', href: '/faculty', icon: LayoutDashboard },
  { name: 'My Assigned Classes', href: '/faculty/allocations', icon: Layers },
  { name: 'My Students', href: '/faculty/students', icon: Users },
  { name: 'Create Lab Task', href: '/faculty/tasks', icon: PlusCircle },
  { name: 'Tasks & Observations', href: '/faculty/observations', icon: FileText },
];

export default function FacultyLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [facultyUser, setFacultyUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef(null);

  // Left Drawer State (3-lines / 3-dots)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Change Password State
  const [mounted, setMounted] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState(null);
  const [pwdSuccess, setPwdSuccess] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchNotifications = async (targetId) => {
    if (!targetId) return;
    try {
      const res = await fetch(`/api/faculty/notifications?facultyId=${encodeURIComponent(targetId)}`);
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    }
  };

  useEffect(() => {
    const role = (localStorage.getItem('bvcec-user-role') || localStorage.getItem('nextgen-user-role') || '').toUpperCase();
    const name = localStorage.getItem('bvcec-user-name');
    const email = localStorage.getItem('bvcec-user-email');
    const id = localStorage.getItem('bvcec-user-id');

    // Strict Role Guard: Students must NEVER be in the Faculty Portal!
    if (role === 'STUDENT') {
      router.replace('/user');
      return;
    }

    if (!id && !role) {
      router.replace('/login?role=faculty');
      return;
    }

    const currentId = id || 'faculty-java';
    if (name) {
      setFacultyUser({ id: currentId, name, email, role: role || 'FACULTY' });
    } else {
      setFacultyUser({ id: currentId, name: 'Prof. S. R. Sharma', email: 'faculty.java@bvcgroup.in', role: 'FACULTY' });
    }

    fetchNotifications(currentId);
    const interval = setInterval(() => fetchNotifications(currentId), 20000);
    return () => clearInterval(interval);
  }, [router]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    if (!facultyUser?.id) return;
    try {
      await fetch('/api/faculty/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facultyId: facultyUser.id, markAllRead: true })
      });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {}
  };

  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event('bvcec-auth-change'));
    window.location.href = '/login?logout=true&role=faculty';
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (pwdForm.newPassword.length < 6) {
      setPwdError("New password must be at least 6 characters long.");
      return;
    }

    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("New Password and Confirm Password do not match.");
      return;
    }

    setPwdLoading(true);
    try {
      const storedId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || facultyUser?.id || '';
      const storedEmail = localStorage.getItem('bvcec-user-email') || facultyUser?.email || '';

      const res = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: storedId,
          email: storedEmail,
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
          confirmPassword: pwdForm.confirmPassword
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPwdSuccess(data.message || "Password updated successfully!");
        setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setTimeout(() => {
          setIsChangePasswordOpen(false);
          setPwdSuccess(null);
        }, 1500);
      } else {
        setPwdError(data.error || "Failed to update password.");
      }
    } catch (err) {
      setPwdError("Network error updating password. Please try again.");
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-zinc-100 flex flex-col font-sans">
      {/* Institutional Top Header */}
      <header className="bg-[#0f0f18] border-b border-zinc-800/80 px-4 sm:px-6 py-3.5 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* 3-Lines Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-zinc-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title="Toggle Navigation Menu (3 Lines)"
              aria-label="Toggle Side Navigation"
            >
              <Menu className="w-5 h-5 text-indigo-400" />
            </button>

            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 shadow-inner">
              <img 
                src="/bvc-logo.png" 
                alt="BVCEC Official Logo" 
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Autonomous Institution • Odalaravu
                </span>
                <span className="text-xs text-zinc-500">Est. 1997</span>
              </div>
              <h1 className="text-base md:text-lg font-bold text-white tracking-tight">
                BONAM VENKATACHALAM ENGINEERING COLLEGE
              </h1>
              <p className="text-xs text-indigo-300/90 font-medium">
                Department of Computer Science and Engineering — Faculty Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all focus:outline-none"
                title="Observations & Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-md animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#14141f] border border-zinc-700/80 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="p-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Observations Inbox</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium transition-colors"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/60 text-xs">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-zinc-500">
                        <p>No observation notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 15).map((notif) => (
                        <Link
                          key={notif.id}
                          href={`/faculty/observations?observationId=${notif.id}`}
                          onClick={() => setIsNotifOpen(false)}
                          className={`block p-3 transition-colors hover:bg-zinc-800/40 ${
                            notif.isRead ? 'opacity-70 bg-transparent' : 'bg-indigo-950/20'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-zinc-100 flex items-center gap-1.5">
                                <span>{notif.studentName}</span>
                                {notif.rollNumber && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300">
                                    {notif.rollNumber}
                                  </span>
                                )}
                              </p>
                              <p className="text-zinc-400 text-[11px] mt-0.5 line-clamp-1">
                                Exp {notif.experimentNumber}: {notif.experimentTitle}
                              </p>
                            </div>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap ${
                              notif.status === 'SUBMITTED_FOR_EVALUATION' || notif.status === 'RESUBMITTED'
                                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                : notif.status === 'APPROVED'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-zinc-800 text-zinc-400'
                            }`}>
                              {notif.status === 'SUBMITTED_FOR_EVALUATION' ? 'Pending Review' : notif.status}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
                            <span>{notif.subjectName || 'Lab'} • {notif.sectionName || 'CSE'}</span>
                            {notif.aiMarks !== null && notif.aiMarks !== undefined && (
                              <span className="text-indigo-400 font-semibold font-mono">
                                AI: {notif.aiMarks}/10
                              </span>
                            )}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="p-2 border-t border-zinc-800 bg-zinc-900/60 text-center">
                    <Link
                      href="/faculty/observations"
                      onClick={() => setIsNotifOpen(false)}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      View All Student Submissions →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-zinc-200">{facultyUser?.name || 'Faculty Member'}</p>
              <p className="text-[11px] text-indigo-400 font-mono">{facultyUser?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-sm">
              FAC
            </div>
            <button
              type="button"
              onClick={() => {
                setIsChangePasswordOpen(true);
                setPwdError(null);
                setPwdSuccess(null);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700/80 hover:bg-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Change Password</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700/80 hover:bg-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible Left Drawer (Toggleable via 3-lines / 3-dots) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            onClick={() => setIsSidebarOpen(false)} 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
          />
          <div className="relative w-72 bg-[#0c0d14] border-r border-white/10 h-full p-4 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Faculty Portal</h3>
                    <p className="text-[10px] text-zinc-400 font-mono">BVCEC Lab Management</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Click 3-Dots to hide sidebar"
                >
                  <MoreVertical className="w-5 h-5 text-indigo-400" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setIsSidebarOpen(false);
                  setIsChangePasswordOpen(true);
                }}
                className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-xs text-zinc-200 cursor-pointer"
              >
                <Lock className="w-4 h-4 text-indigo-400" />
                <span className="flex-1 text-left">Change Password</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Faculty Navigation Sub-Bar */}
      <nav className="bg-[#12121c] border-b border-zinc-800/80 px-6 py-2 sticky top-[73px] z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-1 md:gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-zinc-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            HOD-Assigned Access Active
          </div>
        </div>
      </nav>

      {/* Main Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        {children}
      </main>

      <footer className="border-t border-zinc-900 bg-[#0c0c12] py-4 text-center text-xs text-zinc-500">
        <p>Bonam Venkatachalam Engineering College, Allavaram Mandal, Odalaravu – 533210</p>
        <p className="text-[11px] text-zinc-600 mt-1">CSE Digital Laboratory Management System</p>
      </footer>

      {/* CHANGE PASSWORD MODAL (PORTAL TO BODY: NO VIEWPORT JUMP) */}
      {mounted && isChangePasswordOpen && createPortal(
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsChangePasswordOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-[#0F1015] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Change Password</h3>
                  <p className="text-[11px] text-zinc-400">Update your faculty account credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsChangePasswordOpen(false)}
                className="w-8 h-8 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleChangePasswordSubmit} className="p-6 space-y-4">
              {pwdError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{pwdError}</span>
                </div>
              )}

              {pwdSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{pwdSuccess}</span>
                </div>
              )}

              {/* Current Password */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPwd ? "text" : "password"}
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                    required
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd(!showCurrentPwd)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPwd ? "text" : "password"}
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm(prev => ({ ...prev, newPassword: e.target.value }))}
                    required
                    placeholder="Minimum 6 characters"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd(!showNewPwd)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPwd ? "text" : "password"}
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    required
                    placeholder="Re-enter new password"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsChangePasswordOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwdLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {pwdLoading ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

