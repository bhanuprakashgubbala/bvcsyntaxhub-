'use client';

import { useState } from 'react';
import { Layers, Users, GraduationCap, ArrowRight } from 'lucide-react';
import ClassRegistrationPanel from '@/components/hod/ClassRegistrationPanel';
import FacultyRegistrationPanel from '@/components/hod/FacultyRegistrationPanel';
import StudentRegistrationPanel from '@/components/hod/StudentRegistrationPanel';

export default function HodRegistrationCentrePage() {
  const [activeCard, setActiveCard] = useState(null); // null | 'class' | 'faculty' | 'student'

  if (activeCard === 'class') {
    return <ClassRegistrationPanel onBack={() => setActiveCard(null)} />;
  }

  if (activeCard === 'faculty') {
    return <FacultyRegistrationPanel onBack={() => setActiveCard(null)} />;
  }

  if (activeCard === 'student') {
    return <StudentRegistrationPanel onBack={() => setActiveCard(null)} />;
  }

  return (
    <div className="min-h-[65vh] flex flex-col justify-center py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mx-auto">
        {/* Card 1: Register a Class */}
        <button
          type="button"
          onClick={() => setActiveCard('class')}
          className="group relative flex flex-col items-center justify-center text-center min-h-[280px] p-8 rounded-3xl bg-[#13131c] border border-zinc-800 hover:border-violet-500/70 hover:bg-violet-950/15 transition-all duration-200 shadow-lg hover:shadow-violet-950/40 hover:-translate-y-1 cursor-pointer"
        >
          <div className="w-20 h-20 rounded-2xl bg-violet-600/15 border border-violet-500/30 flex items-center justify-center mb-6 group-hover:scale-105 group-hover:bg-violet-600/25 transition-all">
            <Layers className="w-10 h-10 text-violet-400" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
            Register a Class
          </h2>
          <p className="text-xs text-zinc-400 mt-3 max-w-[220px] leading-relaxed">
            Create sections and associate laboratory courses.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 opacity-80 group-hover:opacity-100">
            Open <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Card 2: Register a Faculty */}
        <button
          type="button"
          onClick={() => setActiveCard('faculty')}
          className="group relative flex flex-col items-center justify-center text-center min-h-[280px] p-8 rounded-3xl bg-[#13131c] border border-zinc-800 hover:border-indigo-500/70 hover:bg-indigo-950/15 transition-all duration-200 shadow-lg hover:shadow-indigo-950/40 hover:-translate-y-1 cursor-pointer"
        >
          <div className="w-20 h-20 rounded-2xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center mb-6 group-hover:scale-105 group-hover:bg-indigo-600/25 transition-all">
            <Users className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
            Register a Faculty
          </h2>
          <p className="text-xs text-zinc-400 mt-3 max-w-[220px] leading-relaxed">
            Add faculty accounts and assign sections & labs.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 opacity-80 group-hover:opacity-100">
            Open <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>

        {/* Card 3: Register a Student */}
        <button
          type="button"
          onClick={() => setActiveCard('student')}
          className="group relative flex flex-col items-center justify-center text-center min-h-[280px] p-8 rounded-3xl bg-[#13131c] border border-zinc-800 hover:border-emerald-500/70 hover:bg-emerald-950/15 transition-all duration-200 shadow-lg hover:shadow-emerald-950/40 hover:-translate-y-1 cursor-pointer"
        >
          <div className="w-20 h-20 rounded-2xl bg-emerald-600/15 border border-emerald-500/30 flex items-center justify-center mb-6 group-hover:scale-105 group-hover:bg-emerald-600/25 transition-all">
            <GraduationCap className="w-10 h-10 text-emerald-400" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
            Register a Student
          </h2>
          <p className="text-xs text-zinc-400 mt-3 max-w-[220px] leading-relaxed">
            Enroll students into active registered sections.
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 opacity-80 group-hover:opacity-100">
            Open <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
        </button>
      </div>
    </div>
  );
}
