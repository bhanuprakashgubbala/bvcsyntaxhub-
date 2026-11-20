const fs = require('fs');
const path = require('path');

const pagePath = path.join(__dirname, '..', 'src', 'app', 'user', 'codespace', 'page.js');
let code = fs.readFileSync(pagePath, 'utf8');

console.log('Original page.js length:', code.length);

// 1. Add interactiveBanner state
if (!code.includes('interactiveBanner')) {
  code = code.replace(
    'const [currentPromptInput, setCurrentPromptInput] = useState("");',
    'const [currentPromptInput, setCurrentPromptInput] = useState("");\r\n  const [interactiveBanner, setInteractiveBanner] = useState("");'
  );
  console.log('Added interactiveBanner state.');
}

// 2. Add handleRewindToPrompt and handleRestartInteractiveSession
const rewindLogic = `
  // Rewind interactive prompt to step idx for editing
  const handleRewindToPrompt = (idx) => {
    if (!interactiveState.active) return;
    const previousAnswer = interactiveState.answers[idx] || "";
    const rewoundAnswers = interactiveState.answers.slice(0, idx);
    const rewoundHistory = interactiveState.historyLines.slice(0, idx);
    setInteractiveState(prev => ({
      ...prev,
      currentPromptIndex: idx,
      answers: rewoundAnswers,
      historyLines: rewoundHistory
    }));
    setCurrentPromptInput(previousAnswer);
    setInteractiveBanner(\`✏️ Editing input for Step \${idx + 1} ("\${interactiveState.prompts[idx]}"). Edit value and press Enter.\`);
    setTimeout(() => {
      inlineInputRef.current?.focus();
      inlineInputRef.current?.select();
      terminalInputRef.current?.focus();
      terminalInputRef.current?.select();
    }, 60);
  };

  // Restart interactive session from beginning
  const handleRestartInteractiveSession = () => {
    const prompts = extractInteractivePrompts(activeFile?.code || code, activeFile?.language || language);
    if (prompts.length > 0) {
      setOutput("");
      setExecutionTime(null);
      setExitCode(null);
      setIsExecutionSuccessful(false);
      setInteractiveState({
        active: true,
        prompts,
        currentPromptIndex: 0,
        answers: [],
        historyLines: []
      });
      setCurrentPromptInput("");
      setInteractiveBanner("↺ Interactive session restarted. Please enter value for Prompt 1:");
      setTimeout(() => {
        inlineInputRef.current?.focus();
        terminalInputRef.current?.focus();
      }, 60);
    } else {
      setOutput("");
      handleRunCode();
    }
  };
`;

if (!code.includes('handleRewindToPrompt')) {
  code = code.replace(
    'runCodeRef.current = handleRunCode;',
    `${rewindLogic}\r\n  runCodeRef.current = handleRunCode;`
  );
  console.log('Added handleRewindToPrompt & handleRestartInteractiveSession.');
}

// 3. Clear interactiveBanner on submit in handleInteractiveInputSubmit
if (!code.includes('setInteractiveBanner("");\r\n      setTimeout(() => {\r\n        inlineInputRef.current?.focus();')) {
  code = code.replace(
    'setCurrentPromptInput("");\r\n      setTimeout(() => {\r\n        inlineInputRef.current?.focus();',
    'setCurrentPromptInput("");\r\n      setInteractiveBanner("");\r\n      setTimeout(() => {\r\n        inlineInputRef.current?.focus();'
  );
}

// 4. Update Bottom Dock terminal rendering for editable prompts
const oldBottomActiveBlock = `{/* Completed Prompt Steps with user entered values */}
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
                          </div>`;

const newBottomActiveBlock = `{/* Completed Prompt Steps with user entered values & In-console Edit Action */}
                          {interactiveState.prompts.slice(0, interactiveState.currentPromptIndex).map((p, idx) => (
                            <div key={idx} className="flex items-center flex-wrap group/item py-0.5">
                              <span className="text-zinc-300 font-mono">{p}</span>
                              <span className="text-cyan-300 font-bold font-mono ml-1">{interactiveState.answers[idx]}</span>
                              <button
                                type="button"
                                onClick={() => handleRewindToPrompt(idx)}
                                className="ml-2.5 px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-cyan-300 text-[10px] font-mono border border-zinc-700/60 transition-all flex items-center gap-1 cursor-pointer opacity-80 group-hover/item:opacity-100 shadow-sm"
                                title="Click to edit this input and rewind execution to this step"
                              >
                                <Edit2 className="w-2.5 h-2.5 text-zinc-400 group-hover/item:text-cyan-300" />
                                <span>Edit</span>
                              </button>
                            </div>
                          ))}

                          {/* Active Input Prompt Step directly inside Output Console */}
                          <div className="flex items-center flex-wrap mt-1">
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
                                onKeyDown={(e) => e.stopPropagation()}
                                className="bg-zinc-900/90 text-cyan-300 font-bold font-mono text-xs outline-none border-b-2 border-cyan-400 focus:border-cyan-300 min-w-[150px] px-2 py-0.5 rounded-t"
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

                          {interactiveBanner && (
                            <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md flex items-center gap-1.5 mt-2 animate-in fade-in">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                              <span>{interactiveBanner}</span>
                            </div>
                          )}

                          <div className="pt-3 text-[11px] text-zinc-500 font-mono italic">
                            (Interactive Console: Type value directly beside prompt. Use arrow keys/backspace to edit before pressing Enter)
                          </div>`;

code = code.replace(oldBottomActiveBlock.replace(/\r\n/g, '\n'), newBottomActiveBlock);
code = code.replace(oldBottomActiveBlock, newBottomActiveBlock);

// 5. Add Bottom Dock output completed action strip
const oldBottomOutputEnd = `<pre className="whitespace-pre-wrap font-mono leading-relaxed select-text text-zinc-100">
                            {output}
                          </pre>
                        </div>`;

const newBottomOutputEnd = `<pre className="whitespace-pre-wrap font-mono leading-relaxed select-text text-zinc-100">
                            {output}
                          </pre>

                          {/* Interactive Execution Action Strip */}
                          {!isRunning && (
                            <div className="mt-3.5 pt-2.5 border-t border-zinc-800/80 flex items-center flex-wrap gap-2 text-[11px] font-mono">
                              <button
                                type="button"
                                onClick={handleRestartInteractiveSession}
                                className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-cyan-500/15 text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Restart execution and enter new or modified inputs"
                              >
                                <RotateCcw className="w-3 h-3 text-cyan-400" />
                                <span>↺ Re-run with New Inputs</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRunCode(stdin)}
                                className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-emerald-500/15 text-zinc-300 hover:text-emerald-300 border border-zinc-700/60 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Re-run immediately with current inputs"
                              >
                                <Play className="w-3 h-3 text-emerald-400" />
                                <span>Re-run with Same Inputs</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setOutput(""); setStdin(""); setInteractiveBanner(""); }}
                                className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border border-zinc-800 hover:border-rose-500/30 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95 ml-auto"
                                title="Clear console output"
                              >
                                <Trash2 className="w-3 h-3 text-zinc-400 hover:text-rose-300" />
                                <span>Clear Console</span>
                              </button>
                            </div>
                          )}
                        </div>`;

code = code.replace(oldBottomOutputEnd.replace(/\r\n/g, '\n'), newBottomOutputEnd);
code = code.replace(oldBottomOutputEnd, newBottomOutputEnd);

// 6. Add Restart Button in Bottom Dock Terminal Toolbar
const oldBottomToolbar = `{/* Clear Output Button */}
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
                    )}`;

const newBottomToolbar = `{/* Restart Execution Button */}
                    {(output || interactiveState.active) && (
                      <button
                        onClick={handleRestartInteractiveSession}
                        className="px-2 py-0.5 rounded bg-zinc-800/80 hover:bg-cyan-500/20 text-zinc-300 hover:text-cyan-300 text-[11px] font-mono border border-zinc-700/60 transition-all flex items-center gap-1 cursor-pointer"
                        title="Restart execution & enter new inputs"
                      >
                        <RotateCcw className="w-3 h-3 text-cyan-400" />
                        <span className="hidden sm:inline">Restart</span>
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
                          setInteractiveBanner("");
                        }}
                        className="p-1 hover:text-rose-400 text-zinc-400 hover:bg-zinc-800 rounded transition-colors"
                        title="Clear console"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}`;

code = code.replace(oldBottomToolbar.replace(/\r\n/g, '\n'), newBottomToolbar);
code = code.replace(oldBottomToolbar, newBottomToolbar);

fs.writeFileSync(pagePath, code, 'utf8');
console.log('Updated page.js length:', code.length);
