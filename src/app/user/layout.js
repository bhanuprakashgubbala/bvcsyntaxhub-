'use client';

import Sidebar from "@/components/Sidebar";
import TopNav from "@/components/TopNav";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function UserLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isFullScreen = pathname === '/user/codespace';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Collapsed / Hidden by default as requested!

  useEffect(() => {
    try {
      const role = (localStorage.getItem('bvcec-user-role') || localStorage.getItem('nextgen-user-role') || '').toUpperCase();
      const id = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id');

      // Unauthenticated visitor guard: redirect to student login
      if (!id && !role) {
        router.replace('/login?role=student');
        return;
      }

      // Cross-role guard: Faculty redirected to faculty portal
      if (role === 'FACULTY') {
        router.replace('/faculty');
        return;
      }
      // Cross-role guard: HOD redirected to HOD portal
      if (role === 'HOD') {
        router.replace('/hod');
        return;
      }
    } catch (e) {
      console.warn('UserLayout role guard error:', e);
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-50 selection:bg-violet-500/30">
      {/* Collapsible Left Sidebar (Hidden by default, opened via 3-lines button, closed via 3-dots) */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      {/* Full-width content layout without hardcoded margin */}
      <div className="flex flex-col min-h-screen w-full">
        <TopNav onToggleSidebar={() => setIsSidebarOpen(prev => !prev)} isSidebarOpen={isSidebarOpen} />
        <main className={isFullScreen ? "flex-1 w-full p-0 m-0 max-w-none overflow-hidden" : "flex-1 p-4 md:p-6 w-full max-w-7xl mx-auto"}>
          {children}
        </main>
      </div>
    </div>
  );
}
