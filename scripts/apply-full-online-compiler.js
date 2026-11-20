const fs = require('fs');
const path = require('path');

const pagePath = path.join(__dirname, '..', 'src', 'app', 'user', 'codespace', 'page.js');
let code = fs.readFileSync(pagePath, 'utf8');

console.log('Original page length:', code.length);

// 1. Add compileErrorOutput & runtimeErrorOutput states if not present
if (!code.includes('compileErrorOutput')) {
  code = code.replace(
    'const [interactiveBanner, setInteractiveBanner] = useState("");',
    'const [interactiveBanner, setInteractiveBanner] = useState("");\r\n  const [compileErrorOutput, setCompileErrorOutput] = useState("");\r\n  const [runtimeErrorOutput, setRuntimeErrorOutput] = useState("");'
  );
  console.log('Added compileErrorOutput & runtimeErrorOutput state.');
}

// 2. Add handleResetToTemplate function
const resetTemplateFn = `
  const handleResetToTemplate = () => {
    if (!activeFile) return;
    const defaultTemplate = dynamicDefaultCode[activeFile.language] || DEFAULT_CODE[activeFile.language] || "";
    if (window.confirm(\`Reset "\${activeFile.name}" to standard default \${activeFile.language.toUpperCase()} template?\`)) {
      setFileSystem(prev => updateFileCode(prev, activeFile.id, defaultTemplate));
      setAiNotification(\`🔄 Reset "\${activeFile.name}" to default template.\`);
      setTimeout(() => setAiNotification(""), 2500);
    }
  };
`;

if (!code.includes('handleResetToTemplate')) {
  code = code.replace(
    'const handleResetCode = () => {',
    `${resetTemplateFn}\r\n  const handleResetCode = () => {`
  );
  console.log('Added handleResetToTemplate.');
}

// 3. Update top command bar buttons to include Reset, Clear, Download
const oldRunGroup = `{/* Run Code Button */}
            {isRunning ? (
              <div className="flex items-center gap-1">
                <button disabled className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md text-[11px] font-bold flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                  <span>Running...</span>
                </button>
                <button onClick={handleStopExecution} className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-md text-[11px] font-bold flex items-center gap-1" title="Stop">
                  <Square className="w-2.5 h-2.5 fill-rose-400" />
                  <span>Stop</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleRunCode()}
                disabled={!activeFile}
                className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black rounded-md text-[11px] font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer active:scale-95 transition-all"
                title="Run Code (Ctrl+Enter)"
              >
                <Play className="w-3 h-3 fill-black" />
                <span>Run</span>
                <kbd className="text-[9px] bg-black/20 px-1 py-0.2 rounded font-mono font-bold">Ctrl+↵</kbd>
              </button>
            )}`;

const newRunGroup = `{/* Top Bar Action Buttons: Run, Stop, Reset, Clear, Download */}
            <div className="flex items-center gap-1.5">
              {isRunning ? (
                <div className="flex items-center gap-1">
                  <button disabled className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md text-[11px] font-bold flex items-center gap-1">
                    <div className="w-2.5 h-2.5 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                    <span>Running...</span>
                  </button>
                  <button onClick={handleStopExecution} className="px-2 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer" title="Stop Execution">
                    <Square className="w-2.5 h-2.5 fill-rose-400" />
                    <span>Stop</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleRunCode()}
                  disabled={!activeFile}
                  className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black rounded-md text-[11px] font-black shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer active:scale-95 transition-all"
                  title="Run Code (Ctrl+Enter)"
                >
                  <Play className="w-3 h-3 fill-black" />
                  <span>Run</span>
                  <kbd className="text-[9px] bg-black/20 px-1 py-0.2 rounded font-mono font-bold">Ctrl+↵</kbd>
                </button>
              )}

              {/* Reset to template button */}
              <button
                onClick={handleResetToTemplate}
                disabled={!activeFile}
                className="hidden sm:flex items-center gap-1 px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-md text-[11px] font-mono border border-zinc-700/60 transition-all cursor-pointer"
                title="Reset file to standard default template"
              >
                <RotateCcw className="w-3 h-3 text-cyan-400" />
                <span>Reset</span>
              </button>

              {/* Clear code button */}
              <button
                onClick={handleResetCode}
                disabled={!activeFile}
                className="hidden sm:flex items-center gap-1 px-2 py-1 bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 rounded-md text-[11px] font-mono border border-zinc-800 hover:border-rose-500/30 transition-all cursor-pointer"
                title="Clear code in editor"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>

              {/* Download code button */}
              <button
                onClick={handleDownloadCode}
                disabled={!activeFile}
                className="hidden md:flex items-center gap-1 px-2 py-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-md text-[11px] font-mono border border-zinc-700/60 transition-all cursor-pointer"
                title="Download source code"
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span>Download</span>
              </button>
            </div>`;

code = code.replace(oldRunGroup.replace(/\r\n/g, '\n'), newRunGroup);
code = code.replace(oldRunGroup, newRunGroup);
console.log('Replaced Run group in top bar.');

// 4. Update Bottom Dock Titlebar tabs to the 5 requested areas:
const oldBottomTabs = `<div className="flex items-center gap-1.5">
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
                  </div>`;

const newBottomTabs = `<div className="flex items-center gap-1">
                    {/* macOS Unix Dots */}
                    <div className="flex items-center gap-1.5 pr-2 mr-1 border-r border-white/[0.08]">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shadow-[0_0_6px_rgba(244,63,94,0.4)]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 shadow-[0_0_6px_rgba(245,158,11,0.4)]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 shadow-[0_0_6px_rgba(16,185,129,0.4)]" />
                    </div>

                    {/* 1. Program Output Tab */}
                    <button
                      onClick={() => setRightPanelTab("output")}
                      className={\`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "output"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Output</span>
                      {interactiveState.active ? (
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" title="Awaiting input" />
                      ) : null}
                    </button>

                    {/* 2. Compilation Errors Tab */}
                    <button
                      onClick={() => setRightPanelTab("compile_error")}
                      className={\`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "compile_error"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm"
                          : compileErrorOutput
                            ? "text-rose-400 hover:bg-rose-500/10"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Compile Errors</span>
                      {compileErrorOutput && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />}
                    </button>

                    {/* 3. Runtime Errors Tab */}
                    <button
                      onClick={() => setRightPanelTab("runtime_error")}
                      className={\`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "runtime_error"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                          : runtimeErrorOutput
                            ? "text-amber-400 hover:bg-amber-500/10"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Bug className="w-3.5 h-3.5 text-amber-400" />
                      <span>Runtime Errors</span>
                      {runtimeErrorOutput && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                    </button>

                    {/* 4. Runtime Input (stdin) Tab */}
                    <button
                      onClick={() => setRightPanelTab("stdin")}
                      className={\`px-2 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "stdin"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Runtime Input</span>
                      {stdin && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Input configured" />}
                    </button>

                    {/* 5. Execution Status Tab */}
                    <button
                      onClick={() => setRightPanelTab("status")}
                      className={\`hidden sm:flex px-2 py-1 rounded-lg text-xs font-bold transition-all items-center gap-1.5 cursor-pointer \${
                        rightPanelTab === "status"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }\`}
                    >
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Status</span>
                    </button>
                  </div>`;

code = code.replace(oldBottomTabs.replace(/\r\n/g, '\n'), newBottomTabs);
code = code.replace(oldBottomTabs, newBottomTabs);
console.log('Replaced bottom tabs.');

// 5. Update Bottom Dock content rendering to handle compile_error, runtime_error, status, and stdin
const oldBottomTabSwitch = `) : rightPanelTab === "stdin" ? (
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
                      placeholder="Enter standard input (stdin) for your program here (e.g. 10\\n20)..."
                      className="flex-1 w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-violet-500 transition-colors resize-none shadow-inner"
                    />
                    <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono pt-1">
                      <span>Values are piped to scanf(), cin, Scanner, or input()</span>
                      <button
                        onClick={() => {
                          setRightPanelTab("output");
                          handleRunCode(stdin);
                        }}
                        className="px-3 py-1 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-bold transition-all shadow-md active:scale-95"
                      >
                        Apply & Run (Ctrl+↵)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto text-xs space-y-3 font-mono">
                    <div className="text-zinc-400">Compiler Diagnostics & Health</div>
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                      <div className="text-zinc-300">Target Language: <strong className="text-white">{activeFile?.language}</strong></div>
                      <div className="text-zinc-300">Execution Server: <strong className="text-cyan-400">{lastEngineUsed}</strong></div>
                      <div className="text-zinc-300">Process Memory: <strong className="text-violet-300">{engineMemory || 'Standard (N/A)'}</strong></div>
                      <div className="text-zinc-300">Last Latency: <strong className="text-emerald-400">{executionTime || '0.00s'}</strong></div>
                      <div className="text-zinc-300">Last Exit Code: <strong className={exitCode === 0 ? 'text-emerald-400' : 'text-rose-400'}>{exitCode !== null ? exitCode : 'N/A'}</strong></div>
                    </div>
                  </div>
                )}`;

const newBottomTabSwitch = `) : rightPanelTab === "compile_error" ? (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto text-xs font-mono select-text">
                    {compileErrorOutput ? (
                      <div className="space-y-3">
                        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                            <span className="font-bold">Compilation Diagnostic</span>
                          </div>
                          <span className="text-[10px] bg-rose-500/20 px-2 py-0.5 rounded text-rose-200">Exit Code: {exitCode || 1}</span>
                        </div>
                        <pre className="p-3.5 rounded-xl bg-black/70 border border-zinc-800 text-rose-200 whitespace-pre-wrap select-text font-mono leading-relaxed shadow-inner">
                          {compileErrorOutput}
                        </pre>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-zinc-500 py-8">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2 opacity-80" />
                        <p className="text-xs font-semibold text-zinc-300">No Compilation Errors</p>
                        <p className="text-[10px] text-zinc-500 mt-1">Source code compiles cleanly with 0 syntax or build errors.</p>
                      </div>
                    )}
                  </div>
                ) : rightPanelTab === "runtime_error" ? (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto text-xs font-mono select-text">
                    {runtimeErrorOutput ? (
                      <div className="space-y-3">
                        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Bug className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="font-bold">Runtime Exception</span>
                          </div>
                          <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded text-amber-200">Exit Code: {exitCode || 1}</span>
                        </div>
                        <pre className="p-3.5 rounded-xl bg-black/70 border border-zinc-800 text-amber-200 whitespace-pre-wrap select-text font-mono leading-relaxed shadow-inner">
                          {runtimeErrorOutput}
                        </pre>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-zinc-500 py-8">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2 opacity-80" />
                        <p className="text-xs font-semibold text-zinc-300">No Runtime Exceptions</p>
                        <p className="text-[10px] text-zinc-500 mt-1">Program executed without runtime errors or crashes.</p>
                      </div>
                    )}
                  </div>
                ) : rightPanelTab === "stdin" ? (
                  <div className="flex-1 p-3.5 bg-[#07080C] flex flex-col min-h-0 space-y-2 font-mono text-xs">
                    <div className="flex items-center justify-between text-xs text-zinc-400">
                      <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        Runtime Input (stdin)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setRightPanelTab("output");
                            handleRunCode(stdin);
                          }}
                          className="px-2.5 py-1 bg-gradient-to-r from-emerald-500 to-teal-400 text-black rounded-lg text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-black" />
                          <span>Run with Input (Ctrl+↵)</span>
                        </button>
                        {stdin && (
                          <button
                            onClick={() => setStdin("")}
                            className="text-[11px] text-zinc-500 hover:text-rose-400 transition-colors px-2 py-1 rounded hover:bg-zinc-800"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px] pb-1">
                      <span className="text-zinc-500 font-semibold uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 text-amber-400" />
                        Presets:
                      </span>
                      {STDIN_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setStdin(preset.value)}
                          className="px-2 py-0.5 rounded-md bg-zinc-900 hover:bg-violet-600/20 text-zinc-400 hover:text-violet-300 border border-zinc-800 hover:border-violet-500/30 transition-all font-mono whitespace-nowrap cursor-pointer shadow-sm"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={stdin}
                      onChange={(e) => setStdin(e.target.value)}
                      placeholder="Enter runtime input here (e.g., '10 20' or multi-line values for scanf, cin, Scanner, input())..."
                      className="flex-1 w-full p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-xs font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500/50 transition-colors resize-none shadow-inner"
                    />
                  </div>
                ) : (
                  <div className="flex-1 p-3.5 bg-[#07080C] overflow-y-auto text-xs space-y-3 font-mono">
                    <div className="text-zinc-400 font-semibold flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Compiler & Execution Status Summary</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                        <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Language Runtime</div>
                        <div className="text-sm font-bold text-white flex items-center gap-2">
                          <span className={\`w-2 h-2 rounded-full \${activeLangConfig.dot}\`} />
                          <span>{activeLangConfig.name} ({activeLangConfig.version})</span>
                        </div>
                        <div className="text-[11px] text-zinc-400">File: <span className="font-mono text-zinc-200">{activeFile?.name}</span></div>
                      </div>

                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                        <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Execution Server</div>
                        <div className="text-sm font-bold text-cyan-300">{lastEngineUsed || 'Default Server'}</div>
                        <div className="text-[11px] text-zinc-400">Memory: <span className="font-mono text-violet-300">{engineMemory || 'Standard Sandbox'}</span></div>
                      </div>

                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                        <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Execution Latency</div>
                        <div className="text-sm font-bold text-emerald-400">{executionTime || '0.00s'}</div>
                        <div className="text-[11px] text-zinc-400">Status: <span className="font-mono text-emerald-300">{isExecutionSuccessful ? 'SUCCESS' : 'COMPLETED'}</span></div>
                      </div>

                      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1.5">
                        <div className="text-[11px] text-zinc-500 uppercase tracking-wider">Process Exit Code</div>
                        <div className={\`text-sm font-bold \${exitCode === 0 ? 'text-emerald-400' : 'text-rose-400'}\`}>
                          {exitCode !== null ? \`Exit \${exitCode}\` : 'Ready'}
                        </div>
                        <div className="text-[11px] text-zinc-400">Errors: <span className="font-mono">{compileErrorOutput ? 'Compilation Error' : runtimeErrorOutput ? 'Runtime Error' : '0 Errors'}</span></div>
                      </div>
                    </div>
                  </div>
                )}`;

code = code.replace(oldBottomTabSwitch.replace(/\r\n/g, '\n'), newBottomTabSwitch);
code = code.replace(oldBottomTabSwitch, newBottomTabSwitch);
console.log('Replaced bottom tab switch.');

// 6. Update handleRunCode to store compileErrorOutput and runtimeErrorOutput
const oldRunCodeOutputSet = `if (data.compileError) {
        finalOutputText = \`❌ Compilation Error:\\n\${data.compileError}\`;
        executionSucceeded = false;
      } else if (data.run) {
        const stdout = data.run.stdout || "";
        const stderr = data.run.stderr || "";
        const runOutput = data.run.output || "";
        if (stderr && computedExitCode !== 0) {
          finalOutputText = runOutput || (stdout ? \`\${stdout}\\n❌ Runtime Error:\\n\${stderr}\` : \`❌ Runtime Error:\\n\${stderr}\`);
          executionSucceeded = false;
        } else if (stdout) {
          finalOutputText = stdout;
          executionSucceeded = computedExitCode === 0 && stdout.trim().length > 0;
        } else if (stderr) {
          finalOutputText = \`❌ Runtime Error:\\n\${stderr}\`;
          executionSucceeded = false;
        } else {
          finalOutputText = "⚠️ Program executed with no console output (exit code 0).";
          executionSucceeded = computedExitCode === 0;
        }
      } else if (data.compile?.stderr && computedExitCode !== 0) {
        finalOutputText = data.compile.output || \`❌ Compilation Error:\\n\${data.compile.stderr}\`;
        executionSucceeded = false;
      } else if (data.error && computedExitCode !== 0) {
        finalOutputText = \`❌ Error: \${data.error}\`;
        executionSucceeded = false;
      } else if (data.output) {
        finalOutputText = data.output;
        executionSucceeded = computedExitCode === 0 && !data.output.startsWith("❌");
      } else {
        finalOutputText = "⚠️ Program executed with no console output.";
        executionSucceeded = false;
      }`;

const newRunCodeOutputSet = `if (data.compileError) {
        setCompileErrorOutput(data.compileError);
        setRuntimeErrorOutput("");
        finalOutputText = \`❌ Compilation Error:\\n\${data.compileError}\`;
        executionSucceeded = false;
      } else if (data.run) {
        const stdout = data.run.stdout || "";
        const stderr = data.run.stderr || "";
        const runOutput = data.run.output || "";
        if (stderr && computedExitCode !== 0) {
          setCompileErrorOutput("");
          setRuntimeErrorOutput(stderr);
          finalOutputText = runOutput || (stdout ? \`\${stdout}\\n❌ Runtime Error:\\n\${stderr}\` : \`❌ Runtime Error:\\n\${stderr}\`);
          executionSucceeded = false;
        } else if (stdout) {
          setCompileErrorOutput("");
          setRuntimeErrorOutput("");
          finalOutputText = stdout;
          executionSucceeded = computedExitCode === 0 && stdout.trim().length > 0;
        } else if (stderr) {
          setCompileErrorOutput("");
          setRuntimeErrorOutput(stderr);
          finalOutputText = \`❌ Runtime Error:\\n\${stderr}\`;
          executionSucceeded = false;
        } else {
          setCompileErrorOutput("");
          setRuntimeErrorOutput("");
          finalOutputText = "⚠️ Program executed with no console output (exit code 0).";
          executionSucceeded = computedExitCode === 0;
        }
      } else if (data.compile?.stderr && computedExitCode !== 0) {
        setCompileErrorOutput(data.compile.stderr);
        setRuntimeErrorOutput("");
        finalOutputText = data.compile.output || \`❌ Compilation Error:\\n\${data.compile.stderr}\`;
        executionSucceeded = false;
      } else if (data.error && computedExitCode !== 0) {
        setCompileErrorOutput("");
        setRuntimeErrorOutput(data.error);
        finalOutputText = \`❌ Error: \${data.error}\`;
        executionSucceeded = false;
      } else if (data.output) {
        finalOutputText = data.output;
        if (data.output.includes("Compilation Error")) {
          setCompileErrorOutput(data.output);
          setRuntimeErrorOutput("");
        } else if (data.output.includes("Runtime Error")) {
          setCompileErrorOutput("");
          setRuntimeErrorOutput(data.output);
        } else {
          setCompileErrorOutput("");
          setRuntimeErrorOutput("");
        }
        executionSucceeded = computedExitCode === 0 && !data.output.startsWith("❌");
      } else {
        setCompileErrorOutput("");
        setRuntimeErrorOutput("");
        finalOutputText = "⚠️ Program executed with no console output.";
        executionSucceeded = false;
      }`;

code = code.replace(oldRunCodeOutputSet.replace(/\r\n/g, '\n'), newRunCodeOutputSet);
code = code.replace(oldRunCodeOutputSet, newRunCodeOutputSet);
console.log('Replaced handleRunCode output parsing.');

fs.writeFileSync(pagePath, code, 'utf8');
console.log('Updated page.js length:', code.length);
