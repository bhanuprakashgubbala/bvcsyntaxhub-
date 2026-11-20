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
  ShieldCheck, 
  LayoutDashboard,
  Sparkles,
  Award,
  Terminal,
  UserPlus,
  Sliders,
  Menu,
  X,
  MoreVertical,
  User,
  Lock,
  Mail,
  Key,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { name: 'Department Overview', href: '/hod', icon: LayoutDashboard },
  { name: 'Bulk Registration', href: '/hod/bulk-registration', icon: UserPlus },
  { name: 'Faculty Allocations', href: '/hod/allocations', icon: Layers },
  { name: 'Faculty Directory', href: '/hod/faculty', icon: Users },
  { name: 'Sections & Students', href: '/hod/sections', icon: GraduationCap },
  { name: 'Submissions & Records', href: '/hod/submissions', icon: FileText },
  { name: 'Customization', href: '/hod/customization', icon: Sliders },
];

export default function HodLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [hodUser, setHodUser] = useState(null);

  // Left Drawer / Collapsible Sidebar State (Toggleable via 3 Lines / 3 Dots)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // HOD Profile Self-Management Modal State
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    userId: 'bsnmurthy@bvcgroup.in',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileSuccess, setProfileSuccess] = useState(null);

  useEffect(() => {
    const role = (localStorage.getItem('bvcec-user-role') || localStorage.getItem('nextgen-user-role') || '').toUpperCase();
    const name = localStorage.getItem('bvcec-user-name');
    const email = localStorage.getItem('bvcec-user-email');
    const id = localStorage.getItem('bvcec-user-id');

    // Strict Role Guard
    if (role === 'STUDENT') {
      router.replace('/user');
      return;
    }
    if (role === 'FACULTY') {
      router.replace('/faculty');
      return;
    }
    if (!id && !role) {
      router.replace('/login?role=hod');
      return;
    }

    const currentEmail = email || 'bsnmurthy@bvcgroup.in';
    const currentName = name || 'Dr. B S N Murthy';
    setHodUser({ name: currentName, email: currentEmail, role: role || 'HOD' });
    setProfileForm(prev => ({ ...prev, userId: currentEmail }));
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event('bvcec-auth-change'));
    window.location.href = '/login?logout=true&role=hod';
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (profileForm.newPassword) {
      if (profileForm.newPassword.length < 6) {
        setProfileError('New password must be at least 6 characters long.');
        return;
      }
      if (profileForm.newPassword !== profileForm.confirmPassword) {
        setProfileError('New password and confirmation do not match.');
        return;
      }
    }

    if (!profileForm.userId.toLowerCase().endsWith('@bvcgroup.in')) {
      setProfileError('Institutional User ID must end with @bvcgroup.in');
      return;
    }

    setProfileLoading(true);

    try {
      const res = await fetch('/api/hod/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newEmail: profileForm.userId.trim().toLowerCase(),
          newPassword: profileForm.newPassword ? profileForm.newPassword.trim() : undefined,
          currentPassword: profileForm.currentPassword ? profileForm.currentPassword.trim() : undefined
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setProfileSuccess('HOD credentials updated successfully! Changes are active.');
        localStorage.setItem('bvcec-user-email', profileForm.userId.trim().toLowerCase());
        setHodUser(prev => ({ ...prev, email: profileForm.userId.trim().toLowerCase() }));
        setProfileForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        setTimeout(() => {
          setIsProfileOpen(false);
          setProfileSuccess(null);
        }, 2000);
      } else {
        setProfileError(data.error || 'Failed to update HOD profile.');
      }
    } catch (err) {
      setProfileError('Network error while updating HOD credentials.');
    } finally {
      setProfileLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-zinc-100 flex flex-col font-sans">
      
      {/* ======================================================================= */}
      {/* 1. INSTITUTIONAL TOP HEADER WITH 3-LINES MENU BUTTON                   */}
      {/* ======================================================================= */}
      <header className="bg-[#0f0f18] border-b border-zinc-800/80 px-4 sm:px-6 py-3.5 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            {/* 3-Lines Hamburger Menu Toggle Button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 text-zinc-300 hover:text-white transition-all shadow-sm cursor-pointer"
              title={isSidebarOpen ? "Collapse Side Navigation" : "Open Side Navigation (3 Lines)"}
              aria-label="Toggle Navigation Drawer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Official College Logo Image */}
            <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 shadow-inner">
              <img 
                src="/bvc-logo.png" 
                alt="BVCEC Official Logo" 
                className="w-full h-full object-contain drop-shadow"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  Autonomous Institution • Odalarevu
                </span>
                <span className="text-xs text-zinc-500 hidden sm:inline">Est. 1997</span>
              </div>
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight flex items-center gap-2">
                BONAM VENKATACHALAM ENGINEERING COLLEGE
              </h1>
              <p className="text-[11px] sm:text-xs text-violet-300/90 font-medium truncate">
                Department of Computer Science and Engineering — HOD Control Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Clickable Profile Card to Open HOD User ID / Password Update Modal */}
            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-violet-500/50 transition-all text-left group cursor-pointer"
              title="Click to update HOD User ID and Password"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-zinc-200 group-hover:text-white transition-colors">{hodUser?.name || 'Dr. B S N Murthy'}</p>
                <p className="text-[10px] text-violet-400 font-mono truncate max-w-[150px]">{hodUser?.email || 'bsnmurthy@bvcgroup.in'}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-300 font-bold text-xs group-hover:bg-violet-500/30 transition-all shadow-inner">
                HOD
              </div>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* ======================================================================= */}
      {/* 2. HORIZONTAL NAVIGATION SUB-BAR (WITH CUSTOMIZATION TAB)               */}
      {/* ======================================================================= */}
      <nav className="bg-[#12121c] border-b border-zinc-800/80 px-4 sm:px-6 py-2 sticky top-[73px] z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-2">
          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (pathname?.startsWith(item.href) && item.href !== '/hod');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all shrink-0 ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs text-zinc-400 font-mono shrink-0">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Department Active: CSE (2025-2026)
            </span>
          </div>
        </div>
      </nav>

      {/* ======================================================================= */}
      {/* 3. COLLAPSIBLE LEFT SIDEBAR / DRAWER (TOGGLEABLE VIA 3-LINES / 3-DOTS)   */}
      {/* ======================================================================= */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div 
            onClick={() => setIsSidebarOpen(false)} 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
          />

          {/* Drawer Sidebar */}
          <div className="relative w-72 bg-[#0c0d14] border-r border-white/10 h-full p-4 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <div>
              {/* Drawer Header with 3-Dots Collapse Button */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-300">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">HOD Features</h3>
                    <p className="text-[10px] text-zinc-400 font-mono">BVCEC Control Console</p>
                  </div>
                </div>

                {/* 3-Dots Toggle Button to Collapse */}
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Click to hide sidebar (3 Dots)"
                >
                  <MoreVertical className="w-5 h-5 text-violet-400" />
                </button>
              </div>

              {/* Module Links */}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (pathname?.startsWith(item.href) && item.href !== '/hod');
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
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

            {/* Bottom Profile Shortcut */}
            <div className="pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setIsSidebarOpen(false);
                  setIsProfileOpen(true);
                }}
                className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-violet-500/50 text-xs text-zinc-200 cursor-pointer"
              >
                <User className="w-4 h-4 text-violet-400" />
                <span className="flex-1 text-left">HOD Profile & Security</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* 4. HOD PROFILE & CREDENTIALS UPDATE MODAL (USER ID & PASSWORD)          */}
      {/* ======================================================================= */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-zinc-900 border border-violet-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-violet-950/40">
            
            <button
              type="button"
              onClick={() => setIsProfileOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-zinc-800">
              <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">HOD Account & Security Settings</h3>
                <p className="text-xs text-zinc-400">Update Department Head User ID and Password</p>
              </div>
            </div>

            <div className="p-3 mb-4 rounded-xl bg-violet-950/30 border border-violet-500/30 text-[11px] text-zinc-300 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                As the Department Head, you have exclusive privilege to update both your <strong>Institutional User ID / Email</strong> and your <strong>Account Password</strong>.
              </div>
            </div>

            {profileError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{profileError}</span>
              </div>
            )}

            {profileSuccess && (
              <div className="p-3 mb-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{profileSuccess}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              
              {/* Editable User ID / College Email */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                  HOD User ID (Official College Email)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={profileForm.userId}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, userId: e.target.value }))}
                    placeholder="bsnmurthy@bvcgroup.in"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pl-9"
                  />
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
                </div>
                <p className="text-[10px] text-zinc-500 mt-1">
                  Must be an institutional address ending in @bvcgroup.in.
                </p>
              </div>

              {/* Optional Current Password Verification */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                  Current Password (To Confirm Changes)
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPwd ? "text" : "password"}
                    value={profileForm.currentPassword}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10 pl-9"
                  />
                  <Key className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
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
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                  New Password (Optional, leave blank to keep current)
                </label>
                <div className="relative">
                  <input
                    type={showNewPwd ? "text" : "password"}
                    value={profileForm.newPassword}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Min 6 characters"
                    minLength={6}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10 pl-9"
                  />
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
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
              {profileForm.newPassword && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPwd ? "text" : "password"}
                      value={profileForm.confirmPassword}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Re-enter new password"
                      required
                      minLength={6}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10 pl-9"
                    />
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPwd(!showConfirmPwd)}
                      className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={profileLoading}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs tracking-wider transition-all shadow-lg shadow-violet-600/30 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {profileLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving Credentials...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Update HOD User ID & Password</span>
                  </>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-[#0c0c12] py-4 text-center text-xs text-zinc-500">
        <p>Bonam Venkatachalam Engineering College, Allavaram Mandal, Odalarevu – 533210, E.G. Dist, A.P.</p>
        <p className="text-[11px] text-zinc-600 mt-1">Autonomous Institution affiliated to JNTUK • Accredited by NAAC with 'A+' Grade</p>
      </footer>
    </div>
  );
}
