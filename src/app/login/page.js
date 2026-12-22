"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  GraduationCap, 
  Users, 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2,
  X,
  Phone,
  ChevronRight,
  Check,
  RefreshCw
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  // Active Login Role Card: 'STUDENT' | 'FACULTY' | 'HOD'
  const [activeRole, setActiveRole] = useState("STUDENT");

  // Existing Login Form States
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Mandatory First-Login Password Change Modal States
  const [isFirstLoginModalOpen, setIsFirstLoginModalOpen] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [firstLoginNewPwd, setFirstLoginNewPwd] = useState("");
  const [firstLoginConfirmPwd, setFirstLoginConfirmPwd] = useState("");
  const [showFirstLoginPwd, setShowFirstLoginPwd] = useState(false);
  const [showFirstLoginConfirmPwd, setShowFirstLoginConfirmPwd] = useState(false);
  const [firstLoginLoading, setFirstLoginLoading] = useState(false);
  const [firstLoginError, setFirstLoginError] = useState(null);

  // Forgot Password Modal States
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotMethod, setForgotMethod] = useState("EMAIL"); // 'EMAIL' | 'PHONE'
  const [forgotStep, setForgotStep] = useState("INPUT"); // 'INPUT' | 'OTP' | 'RESET' | 'SUCCESS'
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotTargetEmail, setForgotTargetEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotResetToken, setForgotResetToken] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotNewPwd, setShowForgotNewPwd] = useState(false);
  const [showForgotConfirmPwd, setShowForgotConfirmPwd] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState(null);
  const [forgotSuccess, setForgotSuccess] = useState(null);
  const [forgotCooldown, setForgotCooldown] = useState(0);

  // Cooldown timers
  useEffect(() => {
    let interval = null;
    if (forgotCooldown > 0) {
      interval = setInterval(() => setForgotCooldown(c => Math.max(0, c - 1)), 1000);
    }
    return () => clearInterval(interval);
  }, [forgotCooldown]);

  // On mount: check URL query params and clear stale sessions if arriving at login
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const roleParam = params.get("role")?.toUpperCase();
        if (roleParam === "STUDENT" || roleParam === "FACULTY" || roleParam === "HOD") {
          handleRoleSelect(roleParam);
        } else {
          // Default to student on fresh landing
          setActiveRole("STUDENT");
        }

        // If logging out or explicitly visiting login, clear stale user credentials
        if (params.get("logout") === "true") {
          localStorage.removeItem("bvcec-user-id");
          localStorage.removeItem("bvcec-user-email");
          localStorage.removeItem("bvcec-user-name");
          localStorage.removeItem("bvcec-user-role");
          localStorage.removeItem("bvcec-user-roll");
          localStorage.removeItem("nextgen-user-id");
          localStorage.removeItem("nextgen-user-role");
        }
      }
    } catch (e) {}
  }, []);

  const formCardRef = useRef(null);
  const identifierInputRef = useRef(null);

  // Switch Active Role & Smooth Scroll to Form
  const handleRoleSelect = (role, shouldScroll = true) => {
    setActiveRole(role);
    setLoginIdentifier("");
    setPassword("");
    setError(null);
    setSuccessMsg(null);
    if (shouldScroll && formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        identifierInputRef.current?.focus();
      }, 400);
    }
  };

  // Auto-detect role when typing identifier
  const handleIdentifierChange = (val) => {
    setLoginIdentifier(val);
    const clean = val.trim().toLowerCase();
    // Student roll number pattern (10 chars or starts with admission year)
    if (
      /^\d{2}[a-z0-9]/i.test(clean) ||
      clean.startsWith('25') ||
      clean.startsWith('24') ||
      clean.startsWith('23') ||
      clean.startsWith('22')
    ) {
      if (activeRole !== "STUDENT") {
        setActiveRole("STUDENT");
      }
    } else if (clean.startsWith('faculty.') || clean.includes('faculty') || clean.startsWith('prof.')) {
      if (activeRole !== "FACULTY") {
        setActiveRole("FACULTY");
      }
    } else if (clean.startsWith('hod.') || clean.includes('hod') || clean.startsWith('dr.')) {
      if (activeRole !== "HOD") {
        setActiveRole("HOD");
      }
    }
  };

  // Persist session keys for all parts of the application
  const persistSessionAndRedirect = (user) => {
    const genuineRole = (user.role || activeRole || "STUDENT").toUpperCase();
    try {
      // 1. Wipe previous session to guarantee no cross-user or demo contamination
      localStorage.removeItem("bvcec-user-id");
      localStorage.removeItem("bvcec-user-email");
      localStorage.removeItem("bvcec-user-name");
      localStorage.removeItem("bvcec-user-role");
      localStorage.removeItem("bvcec-user-roll");
      localStorage.removeItem("bvcec-user-phone");
      localStorage.removeItem("bvcec-user-section");
      localStorage.removeItem("bvcec-user-section-id");
      localStorage.removeItem("nextgen-user-id");
      localStorage.removeItem("nextgen-user-email");
      localStorage.removeItem("nextgen-user-name");
      localStorage.removeItem("nextgen-user-role");
      localStorage.removeItem("nextgen-user-studentid");
      localStorage.removeItem("nextgen-user-dept");
      localStorage.removeItem("nextgen-user-section");
      localStorage.removeItem("nextgen-user-section-id");
      localStorage.removeItem("nextgen-user-batch");
      localStorage.removeItem("nextgen-user-points");

      // 2. Set new verified institutional session storage
      localStorage.setItem("bvcec-user-id", user.id);
      localStorage.setItem("bvcec-user-email", user.email);
      localStorage.setItem("bvcec-user-name", user.fullName || "User");
      localStorage.setItem("bvcec-user-role", genuineRole);
      localStorage.setItem("bvcec-user-roll", user.rollNumber || user.studentId || "");
      if (user.phone) localStorage.setItem("bvcec-user-phone", user.phone);
      localStorage.setItem("bvcec-user-section", user.sectionName || "CSE-A");
      localStorage.setItem("bvcec-user-section-id", user.sectionId || "");

      // 3. NextGen Lab Workspace Session Storage
      localStorage.setItem("nextgen-user-id", user.id);
      localStorage.setItem("nextgen-user-email", user.email);
      localStorage.setItem("nextgen-user-name", user.fullName || "User");
      localStorage.setItem("nextgen-user-role", genuineRole);
      localStorage.setItem("nextgen-user-studentid", user.rollNumber || user.studentId || user.employeeId || "");
      localStorage.setItem("nextgen-user-dept", user.department || "Computer Science & Engineering");
      localStorage.setItem("nextgen-user-section", user.sectionName || "CSE-A");
      localStorage.setItem("nextgen-user-section-id", user.sectionId || "");
      localStorage.setItem("nextgen-user-batch", user.batchYear || "2029");
      localStorage.setItem("nextgen-user-points", String(user.totalPoints || 0));

      if (rememberMe) {
        localStorage.setItem("codex_remembered_role", genuineRole);
        localStorage.setItem("codex_remembered_email", user.email);
      }

      window.dispatchEvent(new Event("bvcec-auth-change"));
    } catch (e) {
      console.warn("Storage warning:", e);
    }

    // Role-based portal routing: perform clean navigation to target portal
    const targetUrl = genuineRole === "HOD" ? "/hod" : genuineRole === "FACULTY" ? "/faculty" : "/user";
    if (typeof window !== "undefined") {
      window.location.href = targetUrl;
    } else {
      router.push(targetUrl);
    }
  };

  // Standard Login (Student, Faculty, HOD)
  const handleLogin = async (e) => {
    e.preventDefault();
    if (isLoading) return; // Prevent duplicate rapid submissions
    setError(null);
    setSuccessMsg(null);

    const trimmed = loginIdentifier.trim();
    // STRICT COLLEGE EMAIL RESTRICTION: Only @bvcgroup.in allowed
    if (trimmed.includes('@') && !trimmed.toLowerCase().endsWith('@bvcgroup.in')) {
      setError("Access restricted. Please use your official college email ending with @bvcgroup.in.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          password: password,
          role: activeRole,
          requestedRole: activeRole
        })
      });

      const rawText = await res.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        setError(`Server returned HTTP ${res.status} (non-JSON response). Please try again.`);
        setIsLoading(false);
        return;
      }

      if (res.ok && data?.success && data.user) {
        if (data.requirePasswordChange) {
          setPendingUser(data.user);
          setFirstLoginNewPwd("");
          setFirstLoginConfirmPwd("");
          setFirstLoginError(null);
          setIsFirstLoginModalOpen(true);
          setIsLoading(false);
          return;
        }

        setSuccessMsg(`Welcome, ${data.user.fullName}! Entering ${data.user.role} Portal...`);
        persistSessionAndRedirect(data.user);
      } else {
        setError(data?.error || `Authentication failed (HTTP ${res.status}). Please verify your credentials.`);
        setIsLoading(false);
      }
    } catch (err) {
      setError("Network or security gateway error. Please try again.");
      setIsLoading(false);
    }
  };

  // Mandatory First-Login Password Change Handler
  const handleFirstLoginPasswordChange = async (e) => {
    e.preventDefault();
    setFirstLoginError(null);

    if (!firstLoginNewPwd || firstLoginNewPwd.length < 6) {
      setFirstLoginError("New password must be at least 6 characters long.");
      return;
    }

    if (firstLoginNewPwd !== firstLoginConfirmPwd) {
      setFirstLoginError("New Password and Confirm Password do not match.");
      return;
    }

    if (firstLoginNewPwd === password) {
      setFirstLoginError("New password must be different from your current default password.");
      return;
    }

    setFirstLoginLoading(true);

    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: pendingUser?.id,
          email: pendingUser?.email,
          currentPassword: password,
          newPassword: firstLoginNewPwd,
          confirmPassword: firstLoginConfirmPwd
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsFirstLoginModalOpen(false);
        setSuccessMsg("Default password updated successfully! Entering your portal...");
        setPassword(firstLoginNewPwd);
        setTimeout(() => {
          persistSessionAndRedirect(pendingUser);
        }, 500);
      } else {
        setFirstLoginError(data.error || "Failed to update password. Please try again.");
      }
    } catch (err) {
      setFirstLoginError("Network error while updating password. Please try again.");
    } finally {
      setFirstLoginLoading(false);
    }
  };

  // Handle Forgot Password Flows
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    setForgotLoading(true);

    try {
      if (forgotStep === "INPUT") {
        const action = forgotMethod === "EMAIL" ? "REQUEST_EMAIL_OTP" : "REQUEST_PHONE_OTP";
        const payload = forgotMethod === "EMAIL"
          ? { action, email: forgotIdentifier }
          : { action, identifier: forgotIdentifier, phone: forgotPhone };

        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setForgotTargetEmail(data.target || forgotIdentifier);
          setForgotStep("OTP");
          setForgotCooldown(60);
          setForgotSuccess(data.message || "A recovery code has been sent.");
        } else {
          setForgotError(data.error || "Unable to process recovery request.");
          if (data.suggestEmail) {
            setForgotMethod("EMAIL");
          }
        }
      } else if (forgotStep === "OTP") {
        const cleanCode = forgotOtp.trim();
        if (!cleanCode || cleanCode.length !== 6) {
          setForgotError("Please enter the 6-digit recovery code.");
          setForgotLoading(false);
          return;
        }

        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "VERIFY_OTP",
            email: forgotTargetEmail,
            code: cleanCode
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setForgotResetToken(data.resetToken);
          setForgotStep("RESET");
          setForgotSuccess("Code verified! Please enter your new password.");
        } else {
          setForgotError(data.error || "Invalid or expired recovery code.");
        }
      } else if (forgotStep === "RESET") {
        if (!forgotNewPassword || forgotNewPassword.length < 6) {
          setForgotError("New password must be at least 6 characters long.");
          setForgotLoading(false);
          return;
        }

        if (forgotNewPassword !== forgotConfirmPassword) {
          setForgotError("New Password and Confirm Password do not match.");
          setForgotLoading(false);
          return;
        }

        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "RESET_PASSWORD",
            email: forgotTargetEmail,
            resetToken: forgotResetToken,
            newPassword: forgotNewPassword,
            confirmPassword: forgotConfirmPassword
          })
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setForgotStep("SUCCESS");
          setForgotSuccess(data.message || "Password reset successfully!");
          setPassword(forgotNewPassword);
          if (forgotTargetEmail) setLoginIdentifier(forgotTargetEmail);
        } else {
          setForgotError(data.error || "Failed to reset password.");
        }
      }
    } catch (err) {
      setForgotError("Network error during password recovery. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResendForgotOtp = async () => {
    if (forgotCooldown > 0 || !forgotTargetEmail) return;
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST_EMAIL_OTP",
          email: forgotTargetEmail
        })
      });
      const data = await res.json();
      if (data.success) {
        setForgotCooldown(60);
        setForgotSuccess(`A new recovery code has been sent to ${forgotTargetEmail}.`);
      } else {
        setForgotError(data.error || "Failed to resend code.");
      }
    } catch (e) {
      setForgotError("Network error resending recovery code.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080B] text-zinc-100 flex flex-col justify-between selection:bg-violet-500/30 font-sans">
      
      {/* Official College Institutional Header */}
      <header className="border-b border-white/[0.08] bg-[#0c0d13]/90 backdrop-blur-xl px-4 sm:px-8 py-3.5 sticky top-0 z-40 shadow-[0_4px_24px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            {/* Official College Logo Image */}
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 shadow-inner">
              <img 
                src="/bvc-logo.png" 
                alt="Bonam Venkata Chalamayya Engineering College" 
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-white tracking-wide uppercase">
                Bonam Venkata Chalamayya Engineering College
              </h1>
              <p className="text-[11px] font-semibold text-violet-400 tracking-wider uppercase flex items-center justify-center sm:justify-start gap-1.5">
                <span>(Autonomous) • Odalarevu</span>
                <span className="text-zinc-600">•</span>
                <span className="text-zinc-400 font-normal">Affiliated to JNTUK • Accredited NAAC 'A'</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Institutional Gateway Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Authentication Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center">
        
        {/* Hero Title with College Crest */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.02] border border-white/10 p-2 mb-4 shadow-[0_0_30px_rgba(139,92,246,0.15)]">
            <img 
              src="/bvc-logo.png" 
              alt="BVCEC Official Crest" 
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
            BVC SYNTAX HUB LOG IN
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 font-medium">
            Bonam Venkatachalam Engineering College (Autonomous) • Smart Digital Lab Observation & Academic Management System
          </p>
        </div>

        {/* TOP ROLE NAVIGATION WITH SMOOTH SCROLL */}
        <div className="flex items-center justify-center gap-2 p-1.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 backdrop-blur-md mb-8 w-full max-w-md shadow-xl">
          <button
            type="button"
            onClick={() => handleRoleSelect("STUDENT")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeRole === "STUDENT"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleSelect("FACULTY")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeRole === "FACULTY"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Faculty</span>
          </button>
          <button
            type="button"
            onClick={() => handleRoleSelect("HOD")}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeRole === "HOD"
                ? "bg-amber-600 text-white shadow-lg shadow-amber-600/30"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>HOD/Admin</span>
          </button>
        </div>

        {/* 1. THREE ROLE CARDS DASHBOARD */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-5xl mb-8">
          
          {/* Card 1: Student Login */}
          <div 
            onClick={() => handleRoleSelect("STUDENT")}
            className={`relative rounded-3xl p-6 transition-all duration-300 cursor-pointer border flex flex-col justify-between ${
              activeRole === "STUDENT"
                ? "bg-gradient-to-b from-violet-950/40 via-zinc-900/90 to-zinc-950 border-violet-500/60 shadow-[0_0_30px_rgba(139,92,246,0.25)] ring-2 ring-violet-500/30"
                : "bg-zinc-900/60 hover:bg-zinc-900/90 border-white/[0.08] hover:border-zinc-700 opacity-80 hover:opacity-100"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                  activeRole === "STUDENT" 
                    ? "bg-violet-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]" 
                    : "bg-zinc-800 text-zinc-400"
                }`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-mono uppercase font-bold px-2.5 py-1 rounded-full ${
                  activeRole === "STUDENT" 
                    ? "bg-violet-500/20 text-violet-300 border border-violet-500/30" 
                    : "bg-zinc-800/80 text-zinc-400"
                }`}>
                  UG Students
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-1.5 flex items-center gap-1.5">
                <span>Student Login</span>
                {activeRole === "STUDENT" && <span className="w-2 h-2 rounded-full bg-violet-400"></span>}
              </h3>
              
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Access assigned lab programming experiments, write & execute in the multi-server Code Space, and submit digital observations for automated evaluation.
              </p>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-semibold text-violet-400">
                {activeRole === "STUDENT" ? "Active Selection" : "Click to Select"}
              </span>
              <button 
                type="button"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeRole === "STUDENT"
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>Student Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2: Faculty Login */}
          <div 
            onClick={() => handleRoleSelect("FACULTY")}
            className={`relative rounded-3xl p-6 transition-all duration-300 cursor-pointer border flex flex-col justify-between ${
              activeRole === "FACULTY"
                ? "bg-gradient-to-b from-indigo-950/40 via-zinc-900/90 to-zinc-950 border-indigo-500/60 shadow-[0_0_30px_rgba(99,102,241,0.25)] ring-2 ring-indigo-500/30"
                : "bg-zinc-900/60 hover:bg-zinc-900/90 border-white/[0.08] hover:border-zinc-700 opacity-80 hover:opacity-100"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                  activeRole === "FACULTY" 
                    ? "bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]" 
                    : "bg-zinc-800 text-zinc-400"
                }`}>
                  <Users className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-mono uppercase font-bold px-2.5 py-1 rounded-full ${
                  activeRole === "FACULTY" 
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30" 
                    : "bg-zinc-800/80 text-zinc-400"
                }`}>
                  Faculty In-Charge
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-1.5 flex items-center gap-1.5">
                <span>Faculty Login</span>
                {activeRole === "FACULTY" && <span className="w-2 h-2 rounded-full bg-indigo-400"></span>}
              </h3>
              
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Allocate lab experiments to sections, supervise student coding in real time, review AI evaluation reports, and assign official marks with feedback.
              </p>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-semibold text-indigo-400">
                {activeRole === "FACULTY" ? "Active Selection" : "Click to Select"}
              </span>
              <button 
                type="button"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeRole === "FACULTY"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>Faculty Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3: HOD Login */}
          <div 
            onClick={() => handleRoleSelect("HOD")}
            className={`relative rounded-3xl p-6 transition-all duration-300 cursor-pointer border flex flex-col justify-between ${
              activeRole === "HOD"
                ? "bg-gradient-to-b from-amber-950/40 via-zinc-900/90 to-zinc-950 border-amber-500/60 shadow-[0_0_30px_rgba(245,158,11,0.25)] ring-2 ring-amber-500/30"
                : "bg-zinc-900/60 hover:bg-zinc-900/90 border-white/[0.08] hover:border-zinc-700 opacity-80 hover:opacity-100"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                  activeRole === "HOD" 
                    ? "bg-amber-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.4)]" 
                    : "bg-zinc-800 text-zinc-400"
                }`}>
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-mono uppercase font-bold px-2.5 py-1 rounded-full ${
                  activeRole === "HOD" 
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30" 
                    : "bg-zinc-800/80 text-zinc-400"
                }`}>
                  Department Head
                </span>
              </div>

              <h3 className="text-lg font-bold text-white mb-1.5 flex items-center gap-1.5">
                <span>HOD Login</span>
                {activeRole === "HOD" && <span className="w-2 h-2 rounded-full bg-amber-400"></span>}
              </h3>
              
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                Departmental curriculum governance, faculty subject allocations, lab sections management, performance records, and comprehensive lab audit logs.
              </p>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] font-semibold text-amber-400">
                {activeRole === "HOD" ? "Active Selection" : "Click to Select"}
              </span>
              <button 
                type="button"
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  activeRole === "HOD"
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/30"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>HOD Control</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* 2. DEDICATED AUTHENTICATION CONSOLE */}
        <div ref={formCardRef} className="w-full max-w-xl bg-zinc-900/90 border border-white/[0.1] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
          
          {/* Subtle Role Gradient Glow */}
          <div className={`absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-500 ${
            activeRole === "STUDENT" ? "bg-violet-600/15" :
            activeRole === "FACULTY" ? "bg-indigo-600/15" :
            "bg-amber-600/15"
          }`} />

          {/* Card Header with Official College Logo */}
          <div className="flex items-center gap-3.5 pb-5 mb-5 border-b border-white/[0.08]">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 shadow-inner">
              <img 
                src="/bvc-logo.png" 
                alt="BVCEC Official Logo" 
                className="w-full h-full object-contain drop-shadow"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                  activeRole === "STUDENT" ? "bg-violet-500/20 text-violet-300" :
                  activeRole === "FACULTY" ? "bg-indigo-500/20 text-indigo-300" :
                  "bg-amber-500/20 text-amber-300"
                }`}>
                  {activeRole} ACCESS
                </span>
                <span className="text-zinc-600 text-xs">•</span>
                <span className="text-xs text-zinc-400 font-semibold">BVCEC Autonomous</span>
              </div>
              <h3 className="text-base font-bold text-white tracking-tight mt-0.5">
                {activeRole === "STUDENT" && "Student Account Login"}
                {activeRole === "FACULTY" && "Faculty Laboratory Login"}
                {activeRole === "HOD" && "HOD Department Control Login"}
              </h3>
            </div>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 shadow-sm animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5 shadow-sm animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed font-semibold">{successMsg}</span>
            </div>
          )}

          {/* DEDICATED INSTITUTIONAL LOGIN FORM */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                {activeRole === "STUDENT" && "Register Number"}
                {activeRole === "FACULTY" && "Registered Phone Number / Email"}
                {activeRole === "HOD" && "HOD Institutional Email"}
              </label>
              <div className="relative">
                <input
                  ref={identifierInputRef}
                  type="text"
                  value={loginIdentifier}
                  onChange={(e) => handleIdentifierChange(e.target.value)}
                  placeholder="Username or Register Number"
                  autoComplete="off"
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Password
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotIdentifier(loginIdentifier || "");
                      setForgotStep("INPUT");
                      setForgotError(null);
                      setForgotSuccess(null);
                      setIsForgotModalOpen(true);
                    }}
                    className="text-[11px] font-semibold text-violet-400 hover:text-violet-300 hover:underline transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="new-password"
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 ${
                activeRole === "STUDENT" ? "bg-violet-600 hover:bg-violet-500 text-white shadow-violet-600/30" :
                activeRole === "FACULTY" ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30" :
                "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30"
              }`}
            >
              <span>{isLoading ? "Authenticating..." : `Sign In to ${activeRole} Portal`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2">
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Institutional Access: Student & Faculty accounts are created exclusively by the Department HOD.
              </p>
            </div>
          </form>
        </div>

      </main>

      {/* Institutional Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0c0d13]/80 py-4 px-6 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/bvc-logo.png" alt="BVCEC" className="w-5 h-5 object-contain opacity-70" />
            <span>Bonam Venkatachalam Engineering College, Odalarevu, Allavaram Mandal, Dr. B.R. Ambedkar Konaseema Dist, AP - 533210</span>
          </div>
          <div>
            <span>© {new Date().getFullYear()} BVCEC CODELAB • All Rights Reserved</span>
          </div>
        </div>
      </footer>

      {/* ============================================================== */}
      {/* 1. MANDATORY FIRST-LOGIN PASSWORD CHANGE MODAL                 */}
      {/* ============================================================== */}
      {isFirstLoginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-zinc-900 border border-violet-500/50 rounded-2xl p-6 shadow-2xl shadow-violet-950/40">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Mandatory Password Setup</h4>
                <p className="text-xs text-zinc-400">BVCEC Autonomous Security Compliance</p>
              </div>
            </div>

            <div className="p-3 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                You are logging in with an institutional default password. You must set a secure personal password before entering the platform.
              </div>
            </div>

            {firstLoginError && (
              <div className="p-3 mb-4 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{firstLoginError}</span>
              </div>
            )}

            <form onSubmit={handleFirstLoginPasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                  New Personal Password
                </label>
                <div className="relative">
                  <input
                    type={showFirstLoginPwd ? "text" : "password"}
                    value={firstLoginNewPwd}
                    onChange={(e) => setFirstLoginNewPwd(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    minLength={6}
                    autoFocus
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFirstLoginPwd(!showFirstLoginPwd)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showFirstLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showFirstLoginConfirmPwd ? "text" : "password"}
                    value={firstLoginConfirmPwd}
                    onChange={(e) => setFirstLoginConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    minLength={6}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowFirstLoginConfirmPwd(!showFirstLoginConfirmPwd)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    {showFirstLoginConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {firstLoginNewPwd && firstLoginConfirmPwd && (
                <div className="text-[11px] font-medium flex items-center gap-1.5">
                  {firstLoginNewPwd === firstLoginConfirmPwd ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Passwords match
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-1">
                      <X className="w-3.5 h-3.5" /> Passwords do not match
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={firstLoginLoading || !firstLoginNewPwd || firstLoginNewPwd !== firstLoginConfirmPwd}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/30"
              >
                {firstLoginLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Set New Password & Enter Platform</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsFirstLoginModalOpen(false)}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFirstLoginModalOpen(false);
                    setSuccessMsg(`Welcome, ${pendingUser?.fullName}! You can update your password anytime in Profile settings.`);
                    persistSessionAndRedirect(pendingUser);
                  }}
                  className="text-xs text-violet-400 hover:text-violet-200 transition-colors underline font-medium cursor-pointer"
                >
                  Skip & Update Later in Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. FORGOT PASSWORD / ACCOUNT RECOVERY MODAL                    */}
      {/* ============================================================== */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-zinc-900 border border-violet-500/40 rounded-2xl p-6 shadow-2xl shadow-violet-900/20">
            <button
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Reset Account Password</h4>
                <p className="text-xs text-zinc-400">Institutional Self-Service Recovery</p>
              </div>
            </div>

            {/* Error & Success Alerts */}
            {forgotError && (
              <div className="p-3 mb-3 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess && forgotStep !== "SUCCESS" && (
              <div className="p-3 mb-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {/* STEP 1: INPUT IDENTIFIER / METHOD */}
            {forgotStep === "INPUT" && (
              <div>
                {/* Method Tabs */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-950 border border-zinc-800 rounded-xl mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMethod("EMAIL");
                      setForgotError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                      forgotMethod === "EMAIL"
                        ? "bg-violet-600 text-white shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>College Email</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMethod("PHONE");
                      setForgotError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                      forgotMethod === "PHONE"
                        ? "bg-violet-600 text-white shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Registered Phone</span>
                  </button>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  {forgotMethod === "EMAIL" ? (
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                        College Email / Roll Number
                      </label>
                      <input
                        type="text"
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder="Username or Register Number"
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                        A secure 6-digit recovery OTP will be sent to your registered @bvcgroup.in mailbox.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                          Roll Number / Institutional Email
                        </label>
                        <input
                          type="text"
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder="Username or Register Number"
                          required
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                          Registered Mobile Number
                        </label>
                        <input
                          type="tel"
                          value={forgotPhone}
                          onChange={(e) => setForgotPhone(e.target.value)}
                          placeholder="e.g. 9876543210 (10 digits)"
                          required
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                        />
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-relaxed">
                          Mobile recovery is only permitted for phone numbers already verified on your account.
                        </p>
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={forgotLoading || !forgotIdentifier.trim()}
                    className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/30"
                  >
                    {forgotLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending Recovery Code...</span>
                      </>
                    ) : (
                      <>
                        <ArrowRight className="w-4 h-4" />
                        <span>Send Recovery Code</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* STEP 2: VERIFY RECOVERY OTP */}
            {forgotStep === "OTP" && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Enter the 6-digit recovery code dispatched to:
                  <br />
                  <strong className="text-violet-400 font-mono">{forgotTargetEmail}</strong>
                </p>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                    Recovery OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="• • • • • •"
                    required
                    autoFocus
                    className="w-full bg-zinc-950 border border-zinc-700 focus:border-violet-500 rounded-xl px-4 py-3 text-center text-xl font-mono tracking-widest text-white placeholder-zinc-600 focus:outline-none transition-colors"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1.5 text-center">
                    Code expires in 5 minutes. Max 5 verification attempts.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading || forgotOtp.trim().length !== 6}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/30"
                >
                  {forgotLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify Code & Proceed</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep("INPUT");
                      setForgotError(null);
                    }}
                    className="text-zinc-400 hover:text-zinc-200 transition-colors"
                  >
                    ← Change Method
                  </button>
                  <button
                    type="button"
                    disabled={forgotCooldown > 0 || forgotLoading}
                    onClick={() => {
                      setForgotStep("INPUT");
                      handleForgotSubmit(new Event("submit"));
                    }}
                    className="text-violet-400 hover:text-violet-300 disabled:opacity-50 transition-colors flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      {forgotCooldown > 0 ? `Resend in ${forgotCooldown}s` : "Resend Code"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: RESET PASSWORD FORM */}
            {forgotStep === "RESET" && (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Identity successfully verified for <strong className="text-violet-400 font-mono">{forgotTargetEmail}</strong>.
                  Please create your new password.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showForgotNewPwd ? "text" : "password"}
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      minLength={6}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotNewPwd(!showForgotNewPwd)}
                      className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showForgotNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showForgotConfirmPwd ? "text" : "password"}
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      minLength={6}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotConfirmPwd(!showForgotConfirmPwd)}
                      className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showForgotConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading || !forgotNewPassword || forgotNewPassword !== forgotConfirmPassword}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/30"
                >
                  {forgotLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Set New Password & Complete</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* STEP 4: SUCCESS CONFIRMATION */}
            {forgotStep === "SUCCESS" && (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white">Password Updated!</h4>
                  <p className="text-xs text-zinc-300 mt-1 max-w-xs mx-auto">
                    Your institutional password has been securely reset. We have pre-filled your new credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-violet-600/30"
                >
                  Back to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
