const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const targetPath = path.join(__dirname, '../src/app/user/codespace/page.js');
let code = fs.readFileSync(targetPath, 'utf8');

// 1. Locate the Academic Lab banner start & Smart Observation modal start
const bannerAnchor = '{/* ACADEMIC LAB TASK PRO HEADER BANNER (WHEN ACTIVE) */}';
const modalAnchor = '{/* SMART DIGITAL LAB OBSERVATION MODAL */}';

const bannerIdx = code.indexOf(bannerAnchor);
const modalIdx = code.indexOf(modalAnchor);

if (bannerIdx === -1 || modalIdx === -1) {
  console.error('Could not find banner or modal anchors');
  process.exit(1);
}

// Modernized Streamlined Academic Banner (Compact 38px, saves vertical space)
const newBanner = `{/* ACADEMIC LAB TASK PRO HEADER BANNER (WHEN ACTIVE) */}
      {activeTask ? (
        <div className="h-10 px-3 bg-gradient-to-r from-[#121326] via-[#0E1019] to-[#121526] border border-violet-500/30 rounded-xl flex items-center justify-between gap-2 text-xs shadow-md shrink-0">
          <div className="flex items-center gap-2 truncate min-w-0">
            <Link 
              href="/user/tasks"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
              title="Return to Tasks Directory"
            >
              <ArrowLeft className="w-3 h-3 text-violet-400" />
              <span className="hidden sm:inline">Tasks</span>
            </Link>

            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/35 font-mono flex items-center gap-1 shrink-0">
              <Building className="w-2.5 h-2.5 text-violet-400" />
              Exp {activeTask.experimentNumber}
            </span>

            <span className="font-semibold text-zinc-100 truncate max-w-[280px]">
              {activeTask.title}
            </span>

            {/* Task Selector Dropdown */}
            {availableTasks.length > 1 && (
              <select 
                value={activeTaskId || ''}
                onChange={(e) => setActiveTaskId(e.target.value || null)}
                className="hidden lg:inline bg-zinc-950/90 text-[11px] text-zinc-300 border border-zinc-800 rounded-lg px-2 py-0.5 font-medium focus:outline-none cursor-pointer max-w-[180px] truncate"
              >
                {availableTasks.map(t => (
                  <option key={t.id} value={t.id} className="bg-zinc-900 text-zinc-200">
                    Exp {t.experimentNumber}: {t.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Observation Pipeline Status Badge */}
            {activeObservation?.status === 'APPROVED' || activeObservation?.status === 'EVALUATED' ? (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <Award className="w-3 h-3 text-emerald-400" />
                Approved: {activeObservation.facultyFinalMarks ?? activeObservation.marksAwarded} / {activeTask.maxMarks || 10} M
              </span>
            ) : activeObservation?.status === 'CORRECTION_REQUIRED' ? (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                <AlertTriangle className="w-3 h-3 text-amber-400" />
                Correction Required
              </span>
            ) : activeObservation?.status === 'RESUBMITTED' ? (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">
                <RefreshCw className="w-3 h-3 text-blue-400" />
                Resubmitted
              </span>
            ) : activeObservation?.status === 'SUBMITTED_FOR_EVALUATION' || activeObservation?.status === 'SUBMITTED' ? (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                <Clock className="w-3 h-3 text-indigo-400" />
                Pending Evaluation
              </span>
            ) : (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-zinc-900 text-zinc-400 border border-zinc-800">
                Not Submitted
              </span>
            )}

            {/* Toggle Problem Details in Right Panel */}
            <button
              onClick={() => {
                if (isRightPanelOpen && rightPanelTab === 'problem') {
                  setIsRightPanelOpen(false);
                } else {
                  setIsRightPanelOpen(true);
                  setRightPanelTab('problem');
                  setActiveActivity('problem');
                }
                setTimeout(() => editorRef.current?.layout(), 50);
              }}
              className="flex items-center gap-1 px-2.5 py-1 bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 rounded-lg text-[11px] font-bold transition-all cursor-pointer"
              title="View Experiment Instructions & Problem Specification"
            >
              <BookOpen className="w-3 h-3 text-violet-400" />
              <span className="hidden sm:inline">Problem Details</span>
            </button>

            {/* Open Observation Modal */}
            <button
              onClick={handleOpenObservationModal}
              className={\`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer \${
                isExecutionSuccessful
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
              }\`}
              title="Open Digital Lab Observation Document"
            >
              <FileCheck className="w-3 h-3 text-violet-300" />
              <span>Observation</span>
            </button>
          </div>
        </div>
      ) : availableTasks.length > 0 ? (
        <div className="h-9 px-3 rounded-xl bg-gradient-to-r from-[#121320] to-[#0d0f17] border border-zinc-800/80 flex items-center justify-between text-xs shadow-md shrink-0">
          <div className="flex items-center gap-2 text-zinc-300">
            <ListTodo className="w-3.5 h-3.5 text-violet-400" />
            <span>You have <strong>{availableTasks.length}</strong> assigned lab experiments.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-500 text-[11px]">Select Experiment:</span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) setActiveTaskId(e.target.value);
              }}
              className="bg-zinc-950 text-violet-300 border border-zinc-800 rounded-lg px-2 py-0.5 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="">Choose Lab Task...</option>
              {availableTasks.map(t => (
                <option key={t.id} value={t.id}>
                  Exp {t.experimentNumber}: {t.title} ({t.subject})
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      `;

code = code.slice(0, bannerIdx) + newBanner + code.slice(modalIdx);

// 2. Locate Main Pro IDE Container start & Floating AI Drawer start
const ideAnchor = '{/* MAIN PRO IDE CONTAINER */}';
const drawerAnchor = '{/* Floating AI Socratic Teaching Assistant Drawer */}';

const ideIdx = code.indexOf(ideAnchor);
const drawerIdx = code.indexOf(drawerAnchor);

if (ideIdx === -1 || drawerIdx === -1) {
  console.error('Could not find IDE or Drawer anchors');
  process.exit(1);
}

// Construct Modernized Pro IDE Container
const newIdeContainer = `{/* MAIN PRO IDE CONTAINER */}
      <div className={\`flex flex-col border border-white/[0.08] overflow-hidden bg-[#07080C] shadow-[0_12px_60px_rgba(0,0,0,0.85)] font-sans text-sm rounded-2xl \${
        isFullscreen ? 'fixed inset-0 z-[9999] rounded-none h-screen w-screen' : 'relative h-[calc(100vh-95px)] min-h-[640px]'
      }\`}>
        
        {/* PRO COMMAND CENTER / TOP NAVIGATION BAR */}
        <div className="h-11 border-b border-white/[0.08] bg-[#0A0C13] flex items-center justify-between px-3 gap-2 shrink-0 z-20 select-none">
          
          {/* Left: Branding & Breadcrumbs */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-violet-600 via-indigo-600 to-emerald-400 flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.35)] shrink-0">
                <Code2 className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="font-extrabold text-[11px] tracking-wider text-white">
                    BVC SYNTAX HUB
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30 font-mono">
                    IDE
                  </span>
                </div>
              </div>
            </div>

            {/* Breadcrumbs */}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-zinc-500 pl-2 border-l border-white/[0.08]">
              <span className="text-zinc-400 font-medium truncate max-w-[140px]">
                {activeTask ? (activeTask.title || 'Academic Task') : 'Institutional Lab'}
              </span>
              <ChevronRight className="w-3 h-3 text-zinc-600" />
              <span className="text-zinc-200 font-semibold flex items-center gap-1 font-mono truncate max-w-[150px]">
                {activeFile ? (
                  <>
                    <span className={\`w-1.5 h-1.5 rounded-full \${activeLangConfig.dot}\`} />
                    {activeFile.name}
                  </>
                ) : (
                  'untitled'
                )}
              </span>
            </div>
          </div>

          {/* Center / Right: Multi-Server, Language, Actions, Run, Stop, Fullscreen */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            
            {/* Multi-Server Selection Dropdown */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900/90 border border-white/[0.08] rounded-xl text-xs shrink-0 shadow-sm hover:border-zinc-700 transition-colors">
              <Server className={\`w-3.5 h-3.5 \${activeServerConfig.iconColor} shrink-0\`} />
              <select
                value={compilerEngine}
                onChange={(e) => setCompilerEngine(e.target.value)}
                className="bg-transparent text-xs text-zinc-100 font-semibold focus:outline-none cursor-pointer pr-1"
                title="Select Compiler Server"
              >
                {compilerServers.map((srv, idx) => (
                  <option key={srv.id} value={srv.id} className="bg-[#10121a] text-zinc-200">
                    {idx + 1}. {srv.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Auto Failover Backup Pill Toggle */}
            <button
              type="button"
              onClick={() => setAutoFallback(!autoFallback)}
              className={\`hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer \${
                autoFallback 
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                  : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:text-zinc-300'
              }\`}
              title="Auto Failover: If primary fails, secondary takes over automatically"
            >
              <ShieldCheck className={\`w-3.5 h-3.5 \${autoFallback ? 'text-emerald-400' : 'text-zinc-500'}\`} />
              <span>Backup: {autoFallback ? 'ON' : 'OFF'}</span>
            </button>

            {/* Language Selection Dropdown */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900/90 border border-white/[0.08] rounded-xl text-xs shrink-0 shadow-sm hover:border-zinc-700 transition-colors">
              <span className={\`w-2 h-2 rounded-full \${activeLangConfig.dot}\`} />
              <select
                value={activeFile?.language || "python"}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={!activeFile}
                className="bg-transparent text-xs text-zinc-100 font-semibold focus:outline-none cursor-pointer pr-1 disabled:opacity-50"
                title="Select Programming Language"
              >
                {(dynamicLanguages.length > 0 ? dynamicLanguages : [
                  { id: "c", name: "C (GCC 13.2)" },
                  { id: "cpp", name: "C++ (G++ 13.2)" },
                  { id: "java", name: "Java (OpenJDK 22)" },
                  { id: "python", name: "Python (3.10)" },
                  { id: "javascript", name: "JavaScript (Node 20)" },
                  { id: "typescript", name: "TypeScript 5.6" },
                  { id: "go", name: "Go 1.23" },
                  { id: "rust", name: "Rust 1.81" }
                ]).map((lang) => (
                  <option key={lang.id} value={lang.id} className="bg-[#10121a] text-zinc-200">
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Save Button */}
            <button 
              onClick={handleSave}
              disabled={!activeFile}
              className="flex items-center gap-1.5 px-3 py-1 bg-zinc-900/80 hover:bg-zinc-800 border border-white/[0.06] text-zinc-300 hover:text-white rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shrink-0"
              title="Save (Ctrl+S)"
            >
              <RefreshCw className={\`w-3.5 h-3.5 \${isSaving ? 'animate-spin text-violet-400' : 'text-zinc-400'}\`} />
              <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
            </button>

            {/* Smart AI Actions: Auto Fix & Optimize */}
            <button
              onClick={handleAutoFix}
              disabled={isAiActionLoading || !activeFile}
              className="hidden lg:flex items-center gap-1 px-2.5 py-1 bg-violet-600/15 hover:bg-violet-600/25 text-violet-300 border border-violet-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Auto Fix: AI analyzes errors and suggests fixes"
            >
              <Wrench className="w-3.5 h-3.5 text-violet-400" />
              <span>Auto Fix</span>
            </button>

            <button
              onClick={handleOptimize}
              disabled={isAiActionLoading || !activeFile}
              className="hidden lg:flex items-center gap-1 px-2.5 py-1 bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Optimize Code: Big-O analysis and efficiency boost"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Optimize</span>
            </button>

            {/* Terminal Dock Switcher */}
            <button
              onClick={() => {
                const nextDock = terminalDock === 'bottom' ? 'right' : 'bottom';
                setTerminalDock(nextDock);
                try { localStorage.setItem('bvcec-codespace-terminal-dock', nextDock); } catch(e){}
                setTimeout(() => editorRef.current?.layout(), 50);
              }}
              className="hidden md:flex items-center gap-1 px-2.5 py-1 bg-zinc-900/80 hover:bg-zinc-800 border border-white/[0.06] text-zinc-400 hover:text-zinc-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title={\`Switch Terminal Dock: Currently \${terminalDock === 'bottom' ? 'Bottom Dock' : 'Right Slide'}\`}
            >
              {terminalDock === 'bottom' ? <PanelRight className="w-3.5 h-3.5 text-cyan-400" /> : <PanelBottom className="w-3.5 h-3.5 text-cyan-400" />}
              <span className="hidden xl:inline">{terminalDock === 'bottom' ? 'Dock Right' : 'Dock Bottom'}</span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="flex items-center gap-1.5 p-1.5 bg-zinc-900/80 hover:bg-zinc-800 border border-white/[0.06] text-zinc-400 hover:text-zinc-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
            </button>

            {/* DIGITAL OBSERVATION QUICK ACTION (WHEN TASK IS ACTIVE) */}
            {activeTask && (
              <button
                onClick={handleOpenObservationModal}
                className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 \${
                  isExecutionSuccessful
                    ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/30 hover:from-violet-600/40 hover:to-indigo-600/40 text-violet-200 border border-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                    : 'bg-zinc-900/80 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-white/[0.06]'
                }\`}
                title="Open Digital Lab Observation Document"
              >
                <FileCheck className={\`w-3.5 h-3.5 \${isExecutionSuccessful ? 'text-violet-300' : 'text-zinc-500'}\`} />
                <span className="hidden sm:inline">Observation</span>
                {isExecutionSuccessful && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#10B981]" />
                )}
              </button>
            )}

            {/* RUN CODE & STOP ACTIONS */}
            {isRunning ? (
              <div className="flex items-center gap-1 shrink-0">
                <button 
                  disabled
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                >
                  <div className="w-3 h-3 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                  <span>Running...</span>
                </button>
                <button
                  onClick={handleStopExecution}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  title="Stop execution"
                >
                  <Square className="w-3 h-3 fill-rose-400" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={() => handleRunCode()}
                disabled={!activeFile}
                className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:via-teal-300 hover:to-emerald-400 disabled:opacity-50 text-black rounded-xl text-xs font-black transition-all shadow-[0_0_25px_rgba(16,185,129,0.45)] hover:shadow-[0_0_35px_rgba(16,185,129,0.65)] active:scale-95 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                title="Run Code (Ctrl + Enter)"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>Run</span>
                <kbd className="hidden sm:inline text-[9px] bg-black/20 border border-black/30 px-1 py-0.5 rounded font-mono font-bold text-black/80">
                  Ctrl+↵
                </kbd>
              </button>
            )}
          </div>
        </div>

        {/* Full-screen dragging overlay to prevent Monaco/iframe mouse capture */}
        {activeResizer && (
          <div className="fixed inset-0 z-[100] cursor-col-resize select-none bg-transparent" />
        )}

        {/* WORKSPACE MIDDLE BODY: ACTIVITY BAR + EXPLORER + EDITOR + CONSOLE + RIGHT PANEL */}
        <div 
          ref={workspaceBodyRef}
          className="flex-1 flex flex-row min-h-0 overflow-hidden relative"
        >
          
          {/* VS CODE STYLE ACTIVITY BAR (44px) */}
          <div className="w-11 bg-[#090A0F] border-r border-white/[0.08] flex flex-col items-center py-2.5 justify-between shrink-0 select-none z-10">
            <div className="flex flex-col items-center gap-2 w-full">
              {/* Explorer Toggle */}
              <button
                onClick={() => {
                  setIsExplorerOpen(!isExplorerOpen);
                  setActiveActivity('explorer');
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`relative p-2 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center \${
                  isExplorerOpen
                    ? 'text-violet-400 bg-violet-500/15'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }\`}
                title="File Explorer (Toggle)"
              >
                <Folder className="w-4 h-4" />
                {isExplorerOpen && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Problem Details Toggle */}
              <button
                onClick={() => {
                  if (isRightPanelOpen && rightPanelTab === 'problem') {
                    setIsRightPanelOpen(false);
                  } else {
                    setIsRightPanelOpen(true);
                    setRightPanelTab('problem');
                    setActiveActivity('problem');
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`relative p-2 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center \${
                  isRightPanelOpen && rightPanelTab === 'problem'
                    ? 'text-violet-400 bg-violet-500/15'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }\`}
                title="Problem / Experiment Details"
              >
                <BookOpen className="w-4 h-4" />
                {isRightPanelOpen && rightPanelTab === 'problem' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* AI Mentor Assistant Toggle */}
              <button
                onClick={() => {
                  if (isRightPanelOpen && rightPanelTab === 'ai') {
                    setIsRightPanelOpen(false);
                  } else {
                    setIsRightPanelOpen(true);
                    setRightPanelTab('ai');
                    setActiveActivity('ai');
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`relative p-2 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center \${
                  isRightPanelOpen && rightPanelTab === 'ai'
                    ? 'text-violet-400 bg-violet-500/15'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }\`}
                title="AI Socratic Professor"
              >
                <GraduationCap className="w-4 h-4" />
                {isRightPanelOpen && rightPanelTab === 'ai' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Output Terminal Toggle */}
              <button
                onClick={() => {
                  if (terminalDock === 'bottom') {
                    setIsTerminalOpen(!isTerminalOpen);
                  } else {
                    setIsOutputCollapsed(!isOutputCollapsed);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`relative p-2 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center \${
                  (terminalDock === 'bottom' ? isTerminalOpen : !isOutputCollapsed)
                    ? 'text-cyan-400 bg-cyan-500/15'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }\`}
                title="Interactive Output Terminal (Toggle)"
              >
                <Terminal className="w-4 h-4" />
                {(terminalDock === 'bottom' ? isTerminalOpen : !isOutputCollapsed) && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                )}
              </button>

              {/* Terminal Dock Switcher */}
              <button
                onClick={() => {
                  const nextDock = terminalDock === 'bottom' ? 'right' : 'bottom';
                  setTerminalDock(nextDock);
                  try { localStorage.setItem('bvcec-codespace-terminal-dock', nextDock); } catch(e){}
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40 transition-all cursor-pointer w-9 h-9 flex items-center justify-center"
                title={\`Switch Terminal Dock: Currently \${terminalDock === 'bottom' ? 'Bottom Dock' : 'Right Slide'}\`}
              >
                {terminalDock === 'bottom' ? <PanelRight className="w-4 h-4" /> : <PanelBottom className="w-4 h-4" />}
              </button>
            </div>

            {/* Bottom Cluster / Settings Icon */}
            <div className="flex flex-col items-center gap-2 w-full">
              <button
                onClick={() => {
                  setIsRightPanelOpen(true);
                  setRightPanelTab('diagnostics');
                }}
                className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40 transition-all cursor-pointer w-9 h-9 flex items-center justify-center"
                title="Compiler Cluster & System Diagnostics"
              >
                <Sliders className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SLOT 1: SIDEBAR EXPLORER (FILES) */}
          {isExplorerOpen && (
            <div 
              style={{ width: \`\${sidebarWidth}px\` }}
              className="bg-[#0c0d14] border-r border-zinc-800/80 flex flex-col shrink-0 animate-in slide-in-from-left duration-200 min-w-[140px] max-w-[480px]"
            >
              <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a]">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-violet-400" />
                  Files Explorer
                </span>
                <div className="flex items-center gap-1.5 text-zinc-400">
                  <button 
                    onClick={handleCreateDefaultAdscFolder} 
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/35 transition-colors cursor-pointer" 
                    title="Open or Create Default Institutional ADSC Folder"
                  >
                    + ADSC
                  </button>
                  <button onClick={handleCreateFile} className="p-1 hover:text-white hover:bg-zinc-800/80 transition-colors rounded" title="New File">
                    <FilePlus className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={handleCreateFolder} className="p-1 hover:text-white hover:bg-zinc-800/80 transition-colors rounded" title="New Folder">
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => window.location.reload()} className="p-1 hover:text-white hover:bg-zinc-800/80 transition-colors rounded" title="Refresh">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => setIsExplorerOpen(false)} 
                    className="p-1 hover:text-white hover:bg-zinc-800/80 transition-colors rounded md:hidden" 
                    title="Close Explorer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="p-2 border-b border-zinc-800/80 bg-[#0c0d14]">
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter files..." 
                    className="w-full pl-7 pr-2 py-1 text-[11px] rounded-lg bg-zinc-950 text-white border border-zinc-800 focus:outline-none focus:border-violet-500 placeholder-zinc-500 font-sans"
                  />
                </div>
              </div>

              {/* Tree list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {renderTree(fileSystem)}
              </div>
            </div>
          )}

          {/* DRAGGABLE RESIZER 1: BETWEEN FILES & MAIN CODING AREA */}
          {isExplorerOpen && (
            <div
              onMouseDown={startResizingSidebar}
              onTouchStart={startResizingSidebar}
              onDoubleClick={() => {
                setSidebarWidth(220);
                try { localStorage.setItem('bvcec-codespace-sidebar-width', '220'); } catch (e) {}
                setTimeout(() => editorRef.current?.layout(), 50);
              }}
              className={\`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 \${
                activeResizer === 'sidebar'
                  ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                  : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
              }\`}
              title="Drag to adjust Files space (Double-click to reset to 220px)"
            >
              <div className="w-0.5 h-6 rounded-full bg-zinc-600 group-hover:bg-white group-hover:h-10 transition-all" />
            </div>
          )}

          {/* SLOT 2: MAIN CODING COLUMN (OCCUPIES 65%–75% OF WORKSPACE WIDTH) */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#090A0F] relative overflow-hidden">
            
            {/* VS CODE STYLE TABS BAR */}
            <div className="h-9 border-b border-zinc-800/80 bg-[#0B0C12] flex items-center justify-between px-2 gap-2 shrink-0 z-10 overflow-x-auto no-scrollbar">
              
              {/* File Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {openFilesList.map((f) => {
                  const isActive = f.id === activeFileId;
                  const langColor = LANGUAGE_COLORS[f.language] || LANGUAGE_COLORS.python;

                  return (
                    <div
                      key={f.id}
                      onClick={() => {
                        setActiveFileId(f.id);
                        setSelectedFolderId(null);
                      }}
                      className={\`group flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs font-medium cursor-pointer transition-all border-b-2 \${
                        isActive
                          ? 'bg-[#12131D] text-white border-violet-500 font-semibold shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border-transparent'
                      }\`}
                    >
                      <span className={\`w-1.5 h-1.5 rounded-full \${langColor.dot}\`} />
                      <span className="truncate max-w-[130px]">{f.name}</span>
                    </div>
                  );
                })}

                <button
                  onClick={handleCreateFile}
                  className="p-1 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 rounded-md transition-colors"
                  title="New File"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Editor Right Mini-Actions */}
              <div className="flex items-center gap-1.5 text-zinc-400 shrink-0">
                
                {/* Font Size Zoom */}
                <div className="flex items-center gap-0.5 bg-zinc-900 border border-zinc-800 rounded-lg px-1 py-0.5 text-[10px]">
                  <button
                    onClick={() => setEditorFontSize(prev => Math.max(11, prev - 1))}
                    className="p-1 hover:text-white transition-colors"
                    title="Zoom Out Font"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <span className="font-mono text-zinc-300 px-1">{editorFontSize}px</span>
                  <button
                    onClick={() => setEditorFontSize(prev => Math.min(18, prev + 1))}
                    className="p-1 hover:text-white transition-colors"
                    title="Zoom In Font"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>

                {/* Format Code */}
                <button
                  onClick={handleFormatCode}
                  className="p-1.5 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Format Document (Alignment & spacing)"
                >
                  <Braces className="w-3.5 h-3.5" />
                </button>

                {/* Word Wrap Toggle */}
                <button
                  onClick={() => setIsWordWrap(!isWordWrap)}
                  className={\`p-1.5 rounded-lg transition-colors \${isWordWrap ? 'text-violet-400 bg-zinc-800' : 'hover:text-white hover:bg-zinc-800'}\`}
                  title="Toggle Word Wrap"
                >
                  <Code2 className="w-3.5 h-3.5" />
                </button>

                {/* Reset / Clear Code */}
                <button
                  onClick={() => {
                    if (confirm("Reset current editor code to empty?")) {
                      handleEditorChange("");
                    }
                  }}
                  className="p-1.5 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Clear / Reset Editor"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Copy Code */}
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                  title="Copy Full Code"
                >
                  {isCopiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                {/* Toggle Bottom Terminal button (when docked bottom) */}
                {terminalDock === 'bottom' && (
                  <button
                    onClick={() => {
                      setIsTerminalOpen(!isTerminalOpen);
                      setTimeout(() => editorRef.current?.layout(), 50);
                    }}
                    className={\`p-1.5 rounded-lg transition-colors \${isTerminalOpen ? 'text-cyan-400 bg-zinc-800' : 'hover:text-white hover:bg-zinc-800'}\`}
                    title={isTerminalOpen ? "Hide Terminal" : "Show Terminal"}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* MONACO EDITOR CONTAINER */}
            <div className="flex-1 bg-[#090A0F] relative min-h-0">
              {activeFile ? (
                <Editor
                  height="100%"
                  language={activeFile.language}
                  theme="vs-dark"
                  value={activeFile.code}
                  onChange={handleEditorChange}
                  onMount={(editor) => {
                    editorRef.current = editor;
                    editor.onDidChangeCursorPosition((e) => {
                      setCursorPos({ ln: e.position.lineNumber, col: e.position.column });
                    });
                  }}
                  options={{
                    minimap: { enabled: false },
                    fontSize: editorFontSize,
                    padding: { top: 12, bottom: 12 },
                    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                    fontLigatures: true,
                    scrollBeyondLastLine: false,
                    cursorBlinking: "smooth",
                    cursorSmoothCaretAnimation: "on",
                    smoothScrolling: true,
                    bracketPairColorization: { enabled: true },
                    automaticLayout: true,
                    wordWrap: isWordWrap ? "on" : "off",
                    formatOnPaste: true,
                    tabSize: 4
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center flex-col gap-4 text-zinc-600">
                  <FileCode2 className="w-16 h-16 opacity-20" />
                  <p>Select a file from the Explorer or click &quot;+&quot; to create a new file</p>
                </div>
              )}
            </div>

            {/* PRO BOTTOM STATUS BAR */}
            <div className="h-6 flex items-center px-3 text-[10px] gap-3 shrink-0 bg-[#0B0C12] border-t border-zinc-800/80 text-zinc-400 select-none">
              <span className="font-semibold text-zinc-200 flex items-center gap-1">
                <span className={\`w-1.5 h-1.5 rounded-full \${activeLangConfig.dot}\`} />
                {activeFile ? \`\${LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language} v\${LANGUAGE_VERSIONS[activeFile.language] || ''}\` : "No file"}
              </span>
              <span className="text-zinc-700">|</span>
              <span>UTF-8</span>
              <span className="text-zinc-700">|</span>
              <span>Spaces: 4</span>
              <span className="text-zinc-700">|</span>
              <span>Ln {cursorPos.ln}, Col {cursorPos.col}</span>
              {executionTime && (
                <>
                  <span className="text-zinc-700">|</span>
                  <span className="text-violet-400 font-mono flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {executionTime}
                  </span>
                </>
              )}
              <span className="text-zinc-700">|</span>
              <button 
                onClick={() => {
                  setIsRightPanelOpen(true);
                  setRightPanelTab('ai');
                }}
                className="text-zinc-400 hover:text-violet-300 transition-colors cursor-pointer flex items-center gap-1"
                title="Click to view AI analysis report"
              >
                <Zap className="w-2.5 h-2.5 text-amber-400" />
                <span>Code Score: <strong className={codeAnalysis.passPercentage >= 70 ? 'text-emerald-400' : 'text-amber-400'}>{codeAnalysis.passPercentage}%</strong></span>
              </button>
              <div className="flex-1" />
              {isRunning ? (
                <span className="text-amber-400 flex items-center gap-1.5 animate-pulse font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  Executing...
                </span>
              ) : isExecutionSuccessful ? (
                <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Exit Code: 0 (Success)
                </span>
              ) : (
                <span className="text-zinc-400 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                  Ready
                </span>
              )}
              <span className="text-zinc-700">|</span>
              <span className="text-zinc-400 flex items-center gap-1">
                <Cpu className="w-2.5 h-2.5 text-violet-400" />
                <span>Engine: {lastEngineUsed}</span>
              </span>
            </div>

            {/* DRAGGABLE HORIZONTAL SPLITTER (WHEN TERMINAL DOCK IS BOTTOM AND TERMINAL IS OPEN) */}
            {terminalDock === 'bottom' && isTerminalOpen && (
              <div
                onMouseDown={startResizingTerminalHeight}
                onTouchStart={startResizingTerminalHeight}
                onDoubleClick={() => {
                  setTerminalHeight(250);
                  try { localStorage.setItem('bvcec-codespace-terminal-height', '250'); } catch (e) {}
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`h-1.5 hover:h-2 transition-all cursor-row-resize select-none relative z-10 group shrink-0 \${
                  activeResizer === 'terminal-height'
                    ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]'
                    : 'bg-[#0f111a] hover:bg-emerald-500/70 border-y border-zinc-800/90'
                }\`}
                title="Drag to resize terminal height (Double-click to reset to 250px)"
              >
                <div className="w-10 h-0.5 mx-auto rounded-full bg-zinc-600 group-hover:bg-white transition-all" />
              </div>
            )}

            {/* UNIFIED OUTPUT CONSOLE (DOCKED AT BOTTOM OF EDITOR) */}
            {terminalDock === 'bottom' && isTerminalOpen && (
              <div 
                style={{ height: \`\${terminalHeight}px\` }} 
                className="shrink-0 flex flex-col bg-[#07080C] border-t border-zinc-800/90 min-h-[120px] max-h-[550px] overflow-hidden"
              >
                {/* Terminal Titlebar */}
                <div className="h-9 bg-[#0A0C13] border-b border-white/[0.08] px-2.5 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1.5">
                    {/* macOS Unix Dots */}
                    <div className="flex items-center gap-1.5 pr-2 mr-1 border-r border-white/[0.08]">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shadow-[0_0_6px_rgba(244,63,94,0.4)]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_6px_rgba(245,158,11,0.4)]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shadow-[0_0_6px_rgba(16,185,129,0.4)]" />
                    </div>

                    {/* Unified Console / Output Tab */}
                    <button
                      onClick={() => setRightPanelTab("output")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "output"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>OUTPUT CONSOLE</span>
                      {interactiveState.active ? (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" title="Awaiting input" />
                      ) : null}
                    </button>

                    {/* Dedicated Input (stdin) Tab */}
                    <button
                      onClick={() => setRightPanelTab("stdin")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "stdin"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Input (stdin)</span>
                      {stdin && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Custom stdin configured" />}
                    </button>

                    {/* Diagnostics Tab */}
                    <button
                      onClick={() => setRightPanelTab("diagnostics")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "diagnostics"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Diagnostics</span>
                    </button>
                  </div>

                  {/* Terminal Toolbar Actions */}
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                    {/* Exit Code Badge */}
                    {exitCode !== null && (
                      <span className={\`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border \${
                        exitCode === 0 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }\`}>
                        <span className={\`w-1.5 h-1.5 rounded-full \${exitCode === 0 ? 'bg-emerald-400' : 'bg-rose-400'}\`} />
                        {exitCode === 0 ? 'Exit 0: Success' : \`Exit \${exitCode}: Error\`}
                      </span>
                    )}

                    {/* Latency */}
                    {executionTime && (
                      <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-violet-500/10 text-violet-300 border border-violet-500/30">
                        <Clock className="w-2.5 h-2.5 text-violet-400" />
                        {executionTime}
                      </span>
                    )}

                    {/* Copy Output Button */}
                    {output && (
                      <button
                        onClick={handleCopyOutput}
                        className="p-1 hover:text-white text-zinc-400 hover:bg-zinc-800 rounded transition-colors"
                        title="Copy Console Output"
                      >
                        {isCopiedOutput ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}

                    {/* Clear Output Button */}
                    {output && (
                      <button
                        onClick={() => {
                          setOutput("");
                          setExecutionTime(null);
                          setExitCode(null);
                          setIsExecutionSuccessful(false);
                        }}
                        className="p-1 hover:text-rose-400 text-zinc-400 hover:bg-zinc-800 rounded transition-colors"
                        title="Clear console"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Maximize Terminal Height Toggle */}
                    <button
                      onClick={() => {
                        setTerminalHeight(prev => prev > 350 ? 250 : 450);
                        setTimeout(() => editorRef.current?.layout(), 50);
                      }}
                      className="p-1 hover:text-white text-zinc-400 hover:bg-zinc-800 rounded transition-colors"
                      title={terminalHeight > 350 ? "Restore Terminal Height" : "Maximize Terminal Height"}
                    >
                      {terminalHeight > 350 ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    </button>

                    {/* Close Terminal Button */}
                    <button
                      onClick={() => {
                        setIsTerminalOpen(false);
                        setTimeout(() => editorRef.current?.layout(), 50);
                      }}
                      className="p-1 hover:text-white text-zinc-400 hover:bg-zinc-800 rounded transition-colors"
                      title="Hide Terminal (Toggle in status bar or activity bar)"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Console Tab Content */}
                {rightPanelTab === "output" ? (
                  <div className="flex-1 flex flex-col min-h-0 bg-[#07080C]">
                    <div 
                      onClick={() => {
                        if (interactiveState.active) {
                          inlineInputRef.current?.focus();
                        }
                      }}
                      className="flex-1 p-3.5 font-mono text-xs overflow-y-auto bg-[#07080C]" 
                      style={{ scrollbarWidth: "thin" }}
                    >
                      {isRunning ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-400">
                          <div className="relative">
                            <div className="w-9 h-9 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                            <Play className="w-4 h-4 text-emerald-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 fill-emerald-400" />
                          </div>
                          <p className="text-xs font-semibold text-zinc-200 animate-pulse">Compiling & executing code...</p>
                          <span className="text-[10px] font-mono text-zinc-500">Connected to {lastEngineUsed}</span>
                        </div>
                      ) : interactiveState.active ? (
                        <div className="space-y-1 text-xs font-mono leading-relaxed select-text">
                          {/* Completed Prompt Steps with user entered values */}
                          {interactiveState.prompts.slice(0, interactiveState.currentPromptIndex).map((p, idx) => (
                            <div key={idx} className="flex items-center flex-wrap">
                              <span className="text-zinc-300 font-mono">{p}</span>
                              <span className="text-cyan-300 font-bold font-mono ml-1">{interactiveState.answers[idx]}</span>
                            </div>
                          ))}

                          {/* Active Input Prompt Step directly inside Output Console */}
                          <div className="flex items-center flex-wrap mt-0.5">
                            <span className="text-zinc-300 font-mono shrink-0">
                              {interactiveState.prompts[interactiveState.currentPromptIndex]}
                            </span>
                            <form onSubmit={handleInteractiveInputSubmit} className="inline-flex items-center ml-1">
                              <input
                                ref={inlineInputRef}
                                type="text"
                                autoFocus
                                value={currentPromptInput}
                                onChange={(e) => setCurrentPromptInput(e.target.value)}
                                className="bg-zinc-900/90 text-cyan-300 font-bold font-mono text-xs outline-none border-b-2 border-cyan-400 focus:border-cyan-300 min-w-[140px] px-2 py-0.5 rounded-t"
                                placeholder="Type value & Enter ↵"
                              />
                              <button
                                type="submit"
                                className="ml-2 px-2.5 py-0.5 rounded text-[10px] font-bold bg-cyan-500 hover:bg-cyan-400 text-black shadow-sm transition-all cursor-pointer font-mono active:scale-95"
                              >
                                Enter ↵
                              </button>
                            </form>
                          </div>

                          <div className="pt-3 text-[11px] text-zinc-500 font-mono italic">
                            (Interactive Console: Enter value directly beside prompt above and press Enter)
                          </div>
                        </div>
                      ) : output ? (
                        <div>
                          {/* Interactive Execution Verification Callout for Digital Observation */}
                          {isExecutionSuccessful && activeTask && (
                            <div className="mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-[#0B1510] to-emerald-950/40 border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-300">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                                  <Sparkles className="w-4 h-4 text-emerald-400" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                                    <span>Execution Verified (Exit Code 0)</span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#10B981]" />
                                  </div>
                                  <div className="text-[11px] text-zinc-400 truncate">
                                    Experiment output recorded for faculty observation review
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={handleOpenObservationModal}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black text-xs font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                              >
                                <FileCheck className="w-3.5 h-3.5" />
                                <span>Complete Observation</span>
                              </button>
                            </div>
                          )}

                          <pre className="whitespace-pre-wrap font-mono leading-relaxed select-text text-zinc-100">
                            {output}
                          </pre>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full gap-2 text-zinc-500">
                          <Terminal className="w-8 h-8 opacity-20" />
                          <p className="text-xs">Click &quot;Run&quot; or press Ctrl+Enter to execute program</p>
                          <span className="text-[10px] text-zinc-600">Supports sequential interactive inputs in C, C++, Java, and Python</span>
                        </div>
                      )}
                    </div>

                    {/* UNIFIED INTERACTIVE CONSOLE INPUT BAR */}
                    <div className="border-t border-white/[0.08] bg-[#0A0C13] p-2 space-y-1.5 shrink-0">
                      {/* Preset Chips */}
                      {!interactiveState.active && (
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
                          <span className="text-zinc-500 font-semibold uppercase tracking-wider shrink-0 flex items-center gap-1 pl-1">
                            <Zap className="w-2.5 h-2.5 text-amber-400" />
                            Input Presets:
                          </span>
                          {STDIN_PRESETS.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                setStdin(preset.value);
                                setRightPanelTab("output");
                                handleRunCode(preset.value);
                              }}
                              className="px-2 py-0.5 rounded-md bg-zinc-900 hover:bg-violet-600/20 text-zinc-400 hover:text-violet-300 border border-zinc-800 hover:border-violet-500/30 transition-all font-mono whitespace-nowrap cursor-pointer shadow-sm"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Command Prompt Line */}
                      <form onSubmit={handleInteractiveInputSubmit} className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-cyan-400 font-mono text-xs font-bold pl-1 shrink-0">
                          <span>›</span>
                          <span className="hidden sm:inline text-zinc-400 text-[11px] font-sans">
                            {interactiveState.active
                              ? \`Input [\${interactiveState.currentPromptIndex + 1}/\${interactiveState.prompts.length}]:\`
                              : 'Console Stdin:'}
                          </span>
                        </div>
                        <input
                          ref={terminalInputRef}
                          type="text"
                          value={currentPromptInput}
                          onChange={(e) => setCurrentPromptInput(e.target.value)}
                          placeholder={
                            interactiveState.active
                              ? \`Type value for "\${interactiveState.prompts[interactiveState.currentPromptIndex]}" & press Enter...\`
                              : 'Type stdin value & press Enter ↵ (or click Run)'
                          }
                          className="flex-1 px-3 py-1 bg-zinc-950 border border-zinc-800 focus:border-cyan-400 rounded-lg text-xs font-mono text-white placeholder-zinc-600 focus:outline-none transition-colors"
                        />
                        <button
                          type="submit"
                          disabled={!currentPromptInput.trim()}
                          className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black text-xs font-bold rounded-lg transition-all cursor-pointer font-mono shrink-0 active:scale-95 shadow-sm"
                        >
                          Submit ↵
                        </button>
                      </form>
                    </div>
                  </div>
                ) : rightPanelTab === "stdin" ? (
                  <div className="flex-1 p-3.5 bg-[#07080C] flex flex-col min-h-0 space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        Standard Input (stdin)
                      </span>
                      {stdin && (
                        <button
                          onClick={() => setStdin("")}
                          className="text-[11px] text-zinc-500 hover:text-rose-400 transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <textarea
                      value={stdin}
                      onChange={(e) => setStdin(e.target.value)}
                      placeholder="Paste multi-line inputs here..."
                      rows={5}
                      className="flex-1 w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-violet-500 resize-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-zinc-500">Passed to program via standard input during compilation.</span>
                      <button
                        onClick={() => {
                          setRightPanelTab("output");
                          handleRunCode(stdin);
                        }}
                        className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-black text-xs font-bold rounded-xl shadow-md cursor-pointer"
                      >
                        Run with this Input ↵
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto space-y-3">
                    <div className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Compiler Server Matrix</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {compilerServers.map(srv => (
                        <div key={srv.id} className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-200">{srv.name}</span>
                            <span className="text-[10px] font-mono text-emerald-400">{srv.ping}</span>
                          </div>
                          <p className="text-[11px] text-zinc-500">{srv.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT SIDE PANEL: WHEN TERMINAL DOCK IS BOTTOM & RIGHT PANEL IS OPEN */}
          {terminalDock === 'bottom' && isRightPanelOpen && (
            <>
              {/* DRAGGABLE RESIZER 2: BETWEEN CODING AREA & RIGHT PANEL */}
              <div
                onMouseDown={startResizingOutput}
                onTouchStart={startResizingOutput}
                onDoubleClick={() => {
                  setOutputWidth(360);
                  try { localStorage.setItem('bvcec-codespace-output-width', '360'); } catch (e) {}
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 \${
                  activeResizer === 'output'
                    ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                    : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
                }\`}
                title="Drag to resize panel (Double-click to reset to 360px)"
              >
                <div className="w-0.5 h-6 rounded-full bg-zinc-600 group-hover:bg-white group-hover:h-10 transition-all" />
              </div>

              {/* RIGHT CONTEXTUAL INFORMATION PANEL */}
              <div 
                style={{ width: \`\${outputWidth}px\` }}
                className="bg-[#0c0d14] border-l border-zinc-800/90 flex flex-col shrink-0 min-w-[260px] max-w-[580px] overflow-hidden"
              >
                {/* Panel Header */}
                <div className="h-9 bg-[#0A0C13] border-b border-white/[0.08] px-2.5 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setRightPanelTab("problem")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "problem"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                      <span>Problem Details</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("ai")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "ai"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-violet-400" />
                      <span>AI Professor</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("diagnostics")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "diagnostics"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Diagnostics</span>
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setIsRightPanelOpen(false);
                      setTimeout(() => editorRef.current?.layout(), 50);
                    }}
                    className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
                    title="Close Panel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Panel Body */}
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#0c0d14] text-xs">
                  {rightPanelTab === "problem" ? (
                    activeTask ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1.5">
                          <div className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                            Exp {activeTask.experimentNumber} • {activeTask.subject?.name || 'Lab'}
                          </div>
                          <h3 className="font-bold text-white text-sm">{activeTask.title}</h3>
                          <p className="text-[11px] text-zinc-400">
                            Assigned by: <strong className="text-zinc-200">{activeTask.faculty?.fullName || 'Faculty'}</strong> • Section: <strong className="text-zinc-200">{activeTask.section?.name || 'CSE-A'}</strong>
                          </p>
                        </div>

                        {activeTask.aim && (
                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                              <Target className="w-3 h-3 text-emerald-400" />
                              Aim
                            </span>
                            <p className="text-zinc-200 text-xs leading-relaxed">{activeTask.aim}</p>
                          </div>
                        )}

                        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-violet-400" />
                            Problem Description
                          </span>
                          <p className="text-zinc-200 text-xs leading-relaxed whitespace-pre-wrap">
                            {activeTask.instructions || activeTask.description || 'Implement the algorithm, test boundary conditions, and verify your output.'}
                          </p>
                        </div>

                        {activeTask.algorithm && (
                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                              <Sliders className="w-3 h-3 text-cyan-400" />
                              Algorithm
                            </span>
                            <pre className="text-zinc-300 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
                              {activeTask.algorithm}
                            </pre>
                          </div>
                        )}

                        {activeTask.sampleInput && (
                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Sample Input</span>
                              <button
                                onClick={() => {
                                  setStdin(activeTask.sampleInput);
                                  alert("Copied sample input to stdin!");
                                }}
                                className="text-[10px] text-cyan-400 hover:underline"
                              >
                                Use as Stdin
                              </button>
                            </div>
                            <pre className="text-emerald-400 font-mono text-xs bg-black/40 p-2 rounded">
                              {activeTask.sampleInput}
                            </pre>
                          </div>
                        )}

                        {activeTask.sampleOutput && (
                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Sample Expected Output</span>
                            <pre className="text-cyan-300 font-mono text-xs bg-black/40 p-2 rounded">
                              {activeTask.sampleOutput}
                            </pre>
                          </div>
                        )}

                        <button
                          onClick={handleOpenObservationModal}
                          className="w-full py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:from-violet-500 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                          <FileCheck className="w-4 h-4" />
                          <span>Open Digital Observation Form</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-zinc-500 space-y-2">
                        <BookOpen className="w-8 h-8 mx-auto opacity-30" />
                        <p className="font-semibold text-zinc-400">Institutional Free Workspace</p>
                        <p className="text-[11px]">No specific academic task is currently active. You can write and execute code in any language.</p>
                      </div>
                    )
                  ) : rightPanelTab === "ai" ? (
                    <div className="flex flex-col h-full space-y-2">
                      <div className="p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl flex items-center gap-2">
                        <Bot className="w-4 h-4 text-violet-400 shrink-0" />
                        <span className="text-[11px] text-violet-200">Socratic AI Assistant: ask questions to get conceptual hints without direct spoiler code.</span>
                      </div>
                      <div className="space-y-2 flex-1 overflow-y-auto">
                        {aiSidebarMessages.map(msg => (
                          <div key={msg.id} className={\`p-3 rounded-xl \${msg.sender === 'user' ? 'bg-violet-600/20 text-white ml-4' : 'bg-zinc-950 border border-zinc-800 text-zinc-200 mr-2'}\`}>
                            <p className="text-xs leading-relaxed">{msg.text}</p>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={(e) => { e.preventDefault(); handleAskAiSidebar(); }} className="flex items-center gap-1.5 pt-2 border-t border-zinc-800">
                        <input
                          type="text"
                          value={aiSidebarInput}
                          onChange={(e) => setAiSidebarInput(e.target.value)}
                          placeholder="Ask AI Professor..."
                          className="flex-1 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-white focus:outline-none focus:border-violet-500"
                        />
                        <button type="submit" disabled={!aiSidebarInput.trim()} className="p-2 bg-violet-600 text-white rounded-lg">
                          <Send className="w-3 h-3" />
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-zinc-300 uppercase tracking-wider">System & Compiler Matrix</div>
                      <div className="space-y-2">
                        {compilerServers.map(srv => (
                          <div key={srv.id} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                            <div>
                              <div className="font-bold text-white">{srv.name}</div>
                              <div className="text-[10px] text-zinc-500">{srv.desc}</div>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{srv.ping}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* RIGHT SIDE DOCK (WHEN TERMINAL DOCK IS RIGHT) */}
          {terminalDock === 'right' && !isOutputCollapsed && (
            <>
              {/* DRAGGABLE RESIZER 2 */}
              <div
                onMouseDown={startResizingOutput}
                onTouchStart={startResizingOutput}
                onDoubleClick={() => {
                  setOutputWidth(420);
                  try { localStorage.setItem('bvcec-codespace-output-width', '420'); } catch (e) {}
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={\`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 \${
                  activeResizer === 'output'
                    ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                    : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
                }\`}
                title="Drag to resize Output slide (Double-click to reset to 420px)"
              >
                <div className="w-0.5 h-6 rounded-full bg-zinc-600 group-hover:bg-white group-hover:h-10 transition-all" />
              </div>

              {/* RIGHT SIDE PRO OUTPUT SLIDE */}
              <div 
                style={{ width: \`\${outputWidth}px\` }}
                className="w-full md:w-auto bg-[#0c0d14] border-t md:border-t-0 md:border-l border-zinc-800/90 flex flex-col shrink-0 min-w-[240px] max-w-[850px]"
              >
                {/* Titlebar */}
                <div className="h-9 bg-[#0A0C13] border-b border-white/[0.08] px-2.5 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setRightPanelTab("output")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "output"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>CONSOLE</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("stdin")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "stdin"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Input</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("problem")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "problem"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                      <span>Problem</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("ai")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "ai"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-violet-400" />
                      <span>AI Mentor</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-400">
                    <button
                      onClick={() => {
                        setIsOutputCollapsed(true);
                        setTimeout(() => editorRef.current?.layout(), 50);
                      }}
                      className="p-1 hover:text-white rounded hover:bg-zinc-800"
                      title="Collapse"
                    >
                      <Minimize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Body for Right Slide */}
                {rightPanelTab === "output" ? (
                  <div className="flex-1 flex flex-col min-h-0 bg-[#07080C]">
                    <div className="flex-1 p-3.5 font-mono text-xs overflow-y-auto bg-[#07080C]">
                      {isRunning ? (
                        <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-400">
                          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                          <p className="text-xs">Executing code...</p>
                        </div>
                      ) : interactiveState.active ? (
                        <div className="space-y-1 text-xs font-mono">
                          {interactiveState.prompts.slice(0, interactiveState.currentPromptIndex).map((p, idx) => (
                            <div key={idx}>
                              <span className="text-zinc-300">{p}</span>
                              <span className="text-cyan-300 font-bold ml-1">{interactiveState.answers[idx]}</span>
                            </div>
                          ))}
                          <div className="flex items-center mt-1">
                            <span className="text-zinc-300">{interactiveState.prompts[interactiveState.currentPromptIndex]}</span>
                            <form onSubmit={handleInteractiveInputSubmit} className="inline-flex ml-1">
                              <input
                                ref={inlineInputRef}
                                type="text"
                                autoFocus
                                value={currentPromptInput}
                                onChange={(e) => setCurrentPromptInput(e.target.value)}
                                className="bg-zinc-900 text-cyan-300 font-mono text-xs outline-none border-b border-cyan-400 px-1"
                              />
                            </form>
                          </div>
                        </div>
                      ) : output ? (
                        <pre className="whitespace-pre-wrap font-mono select-text text-zinc-100">{output}</pre>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                          <Terminal className="w-8 h-8 opacity-20" />
                          <p className="text-xs mt-2">Ready to run</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto text-xs text-zinc-300">
                    <p>Select another tab or switch back to Console.</p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* COLLAPSED EXPAND STRIP FOR RIGHT DOCK */}
          {terminalDock === 'right' && isOutputCollapsed && (
            <div 
              onClick={() => {
                setIsOutputCollapsed(false);
                setTimeout(() => editorRef.current?.layout(), 50);
              }}
              className="hidden md:flex flex-col items-center justify-between py-4 px-1.5 bg-[#0B0C12] border-l border-zinc-800/90 hover:bg-zinc-800/50 cursor-pointer transition-all w-11 shrink-0 select-none group"
              title="Click to expand Output Panel"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="p-1.5 rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30 group-hover:bg-violet-600/35 transition-all shadow-[0_0_10px_rgba(139,92,246,0.2)]">
                  <Terminal className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 [writing-mode:vertical-rl] rotate-180 group-hover:text-white transition-colors mt-2">
                  Console Output
                </span>
              </div>
              <div className="p-1 text-zinc-500 group-hover:text-white transition-colors">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          )}

        </div>
      </div>

      `;

code = code.slice(0, ideIdx) + newIdeContainer + code.slice(drawerIdx);

// Validate full syntax with Babel
try {
  parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Stage 2 Syntax Valid! Total file length:', code.length);
} catch (err) {
  console.error('✗ Stage 2 Parse Error:', err.message);
  process.exit(1);
}

fs.writeFileSync(targetPath, code);
console.log('Modernization Stage 2 successfully written to page.js!');
