"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  Search,
  Settings,
  LogOut,
  ShieldAlert,
  User,
  Code2,
  Award,
  Trophy,
  ChevronDown,
  Mail,
  Building2,
  BookOpen,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Key,
  Menu
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseRegistrationNumber } from "@/lib/studentParser";
import { useUser } from "@/context/UserContext";

export default function TopNav({ onToggleSidebar, isSidebarOpen }) {
  const router = useRouter();
  const { user: authUser, logout: authLogout } = useUser();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Change Password State
  const [mounted, setMounted] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState(null);
  const [pwdSuccess, setPwdSuccess] = useState(null);

  const computeInitials = (name, email) => {
    if (name && name !== "Student" && name !== "BVC Student") {
      const parts = name.split(" ").filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
    if (email) {
      const clean = email.split("@")[0];
      return clean.slice(0, 2).toUpperCase();
    }
    return "ST";
  };

  const resolvedName = authUser?.fullName || authUser?.name || (typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-name') : '') || "Student";
  const resolvedEmail = authUser?.email || (typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-email') : '') || "";
  const resolvedRoll = authUser?.rollNumber || authUser?.studentId || (typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-roll') : '') || "";

  const userData = {
    name: resolvedName,
    email: resolvedEmail,
    studentId: resolvedRoll,
    branchShort: authUser?.branchShort || "Student",
    section: authUser?.section || (typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-section') : '') || "CSE-A",
    department: authUser?.department || "Computer Science & Engineering",
    batchYear: authUser?.batchYear || "2029",
    organization: authUser?.organization || "BVCEC Odalarevu",
    points: authUser?.points ?? authUser?.totalPoints ?? 0,
    initials: computeInitials(resolvedName, resolvedEmail),
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = () => {
    if (authLogout) authLogout();
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.dispatchEvent(new Event('bvcec-auth-change'));
      window.location.href = "/login?role=student";
    } else {
      router.push("/login?role=student");
    }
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
      const storedId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '';
      const storedEmail = localStorage.getItem('bvcec-user-email') || userData.email || '';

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
    <header className="h-16 border-b border-white/[0.08] bg-[#08090D]/90 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-3">
        {/* 3-Lines Hamburger Menu Button */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 text-zinc-300 hover:text-white transition-all shadow-sm cursor-pointer"
          title="Toggle Navigation Menu (3 Lines)"
          aria-label="Toggle Side Navigation"
        >
          <Menu className="w-5 h-5 text-violet-400" />
        </button>

        <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 p-0.5 flex items-center justify-center shrink-0">
          <img 
            src="/bvc-logo.png" 
            alt="BVCEC Logo" 
            className="w-full h-full object-contain"
          />
        </div>
        <h2 className="text-zinc-50 font-semibold text-sm md:text-base flex items-center flex-wrap gap-2.5">
          <span>Hello, <span className="uppercase text-emerald-400 font-extrabold tracking-wide">{userData.name}</span></span>
          <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[11px] font-bold border border-emerald-500/30 flex items-center gap-1.5 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Online
          </span>
          <span className="hidden sm:inline-flex px-2 py-0.5 bg-white/[0.05] text-zinc-300 rounded-md text-[11px] font-mono border border-white/[0.08]">
            BVCEC • {userData.department || "Autonomous"}
          </span>
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <Link 
          href="/user/tasks"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-600/15 hover:bg-violet-600/25 text-violet-300 hover:text-white rounded-xl text-xs font-bold transition-all border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]"
        >
          <BookOpen className="w-3.5 h-3.5 text-violet-400" />
          <span>My Lab Tasks</span>
        </Link>

        <div className="h-5 w-px bg-white/[0.08] hidden sm:block"></div>

        <div className="relative" ref={dropdownRef}>
          <div
            className="flex items-center gap-3 cursor-pointer group p-1.5 rounded-lg hover:bg-zinc-900 transition-colors"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-xs border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                {userData.initials}
              </div>
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0D0D11] rounded-full shadow-[0_0_5px_#10B981]"></div>
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-zinc-50 leading-none truncate max-w-[140px]">
                {userData.name}
              </p>
              <p className="text-xs text-zinc-400 mt-1 font-mono">{userData.studentId}</p>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-zinc-500 transition-transform ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </div>

          {/* Profile Dropdown */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#18181B] border border-zinc-800 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.5)] overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Header Info */}
              <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 font-bold text-base border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.2)]">
                    {userData.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-zinc-50 text-base truncate">
                      {userData.name}
                    </h3>
                    <p className="text-xs text-violet-400 flex items-center gap-1 font-medium mt-0.5">
                      <Trophy className="w-3 h-3" /> {userData.points} Points
                    </p>
                  </div>
                </div>
                <div className="space-y-2 mt-3">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-950/50 p-2 rounded-lg border border-zinc-800/50">
                    <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="truncate" title={userData.email}>
                      {userData.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-950/50 p-2 rounded-lg border border-zinc-800/50">
                    <Building2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="truncate">
                      {userData.organization} • {userData.department}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400 bg-zinc-950/50 p-2 rounded-lg border border-zinc-800/50">
                    <BookOpen className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span className="truncate font-mono">
                      Batch {userData.batchYear} • ID: {userData.studentId}
                    </span>
                  </div>
                </div>
              </div>

              {/* Coding Performance Section */}
              <div className="p-4 border-b border-zinc-800">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Code2 className="w-3.5 h-3.5" /> Language Proficiency
                </h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-300 font-medium">Python</span>
                      <span className="text-emerald-400 font-mono">92%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: "92%" }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-300 font-medium">C / C++</span>
                      <span className="text-cyan-400 font-mono">84%</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 rounded-full"
                        style={{ width: "84%" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="p-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangePasswordOpen(true);
                    setIsProfileOpen(false);
                    setPwdError(null);
                    setPwdSuccess(null);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-violet-400" /> Change Password
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL (PORTAL TO BODY: ELIMINATES VIEWPORT JUMP) */}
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
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Change Password</h3>
                  <p className="text-[11px] text-zinc-400">Update your account login credentials</p>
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
                    placeholder="Enter current password (or leave blank if Google account)"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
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
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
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
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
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
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow-lg shadow-violet-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {pwdLoading ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
