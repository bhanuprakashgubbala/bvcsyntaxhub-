const fs = require('fs');
const path = require('path');

const pagePath = path.join(__dirname, '..', 'src', 'app', 'user', 'codespace', 'page.js');
let code = fs.readFileSync(pagePath, 'utf8');

const oldRightTitlebar = `<div className="flex items-center gap-1 text-zinc-400">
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
                  </div>`;

const newRightTitlebar = `<div className="flex items-center gap-1 text-zinc-400">
                    {(output || interactiveState.active) && (
                      <button
                        onClick={handleRestartInteractiveSession}
                        className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-cyan-500/20 text-zinc-300 hover:text-cyan-300 text-[11px] font-mono border border-zinc-700/60 transition-all flex items-center gap-1 cursor-pointer"
                        title="Restart execution & enter new inputs"
                      >
                        <RotateCcw className="w-3 h-3 text-cyan-400" />
                        <span className="hidden sm:inline">Restart</span>
                      </button>
                    )}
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
                  </div>`;

code = code.replace(oldRightTitlebar.replace(/\r\n/g, '\n'), newRightTitlebar);
code = code.replace(oldRightTitlebar, newRightTitlebar);

const oldRightActiveBlock = `) : interactiveState.active ? (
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
                      )`;

const newRightActiveBlock = `) : interactiveState.active ? (
                        <div className="space-y-1 text-xs font-mono">
                          {interactiveState.prompts.slice(0, interactiveState.currentPromptIndex).map((p, idx) => (
                            <div key={idx} className="flex items-center flex-wrap group/item py-0.5">
                              <span className="text-zinc-300">{p}</span>
                              <span className="text-cyan-300 font-bold ml-1">{interactiveState.answers[idx]}</span>
                              <button
                                type="button"
                                onClick={() => handleRewindToPrompt(idx)}
                                className="ml-2 px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-cyan-300 text-[10px] font-mono border border-zinc-700/60 transition-all flex items-center gap-1 cursor-pointer opacity-80 group-hover/item:opacity-100 shadow-sm"
                                title="Click to edit this input and rewind execution to this step"
                              >
                                <Edit2 className="w-2.5 h-2.5 text-zinc-400 group-hover/item:text-cyan-300" />
                                <span>Edit</span>
                              </button>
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
                                onKeyDown={(e) => e.stopPropagation()}
                                className="bg-zinc-900 text-cyan-300 font-bold font-mono text-xs outline-none border-b border-cyan-400 px-1"
                                placeholder="Type & Enter ↵"
                              />
                            </form>
                          </div>
                          {interactiveBanner && (
                            <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-1 rounded-md flex items-center gap-1 mt-1.5 animate-in fade-in">
                              <AlertCircle className="w-3 h-3 shrink-0 text-amber-400" />
                              <span>{interactiveBanner}</span>
                            </div>
                          )}
                        </div>
                      ) : output ? (
                        <div>
                          <pre className="whitespace-pre-wrap font-mono select-text text-zinc-100">{output}</pre>
                          {!isRunning && (
                            <div className="mt-3 pt-2 border-t border-zinc-800 flex items-center flex-wrap gap-1.5 text-[10px] font-mono">
                              <button
                                type="button"
                                onClick={handleRestartInteractiveSession}
                                className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Restart execution and enter new or modified inputs"
                              >
                                <RotateCcw className="w-2.5 h-2.5 text-cyan-400" />
                                <span>↺ New Inputs</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRunCode(stdin)}
                                className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-emerald-500/15 text-zinc-300 hover:text-emerald-300 border border-zinc-700/60 flex items-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95"
                                title="Re-run immediately with current inputs"
                              >
                                <Play className="w-2.5 h-2.5 text-emerald-400" />
                                <span>Re-run</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => { setOutput(""); setStdin(""); setInteractiveBanner(""); }}
                                className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 border border-zinc-800 hover:border-rose-500/30 flex items-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95 ml-auto"
                                title="Clear console output"
                              >
                                <Trash2 className="w-2.5 h-2.5 text-zinc-400 hover:text-rose-300" />
                                <span>Clear</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )`;

code = code.replace(oldRightActiveBlock.replace(/\r\n/g, '\n'), newRightActiveBlock);
code = code.replace(oldRightActiveBlock, newRightActiveBlock);

fs.writeFileSync(pagePath, code, 'utf8');
console.log('Right dock updated, new length:', code.length);
