{/* MAIN PRO IDE CONTAINER */}
      <div className={`flex flex-col border border-white/[0.08] overflow-hidden bg-[#07080C] shadow-[0_12px_60px_rgba(0,0,0,0.85)] font-sans text-sm rounded-2xl ${
        isFullscreen ? 'fixed inset-0 z-[9999] rounded-none h-screen w-screen' : 'relative h-[calc(100vh-95px)] min-h-[640px]'
      }`}>
        
        {/* DESKTOP VS CODE STYLE TOP MENU BAR (32px) */}
        <div className="h-8 bg-[#0D0E15] border-b border-white/[0.08] px-2.5 flex items-center justify-between text-xs select-none z-30 shrink-0">
          <div className="flex items-center gap-1">
            {/* BVC Brand Icon */}
            <div className="flex items-center gap-1.5 mr-2 pr-2 border-r border-white/[0.08]">
              <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-violet-600 via-indigo-600 to-emerald-400 flex items-center justify-center shadow-sm">
                <Code2 className="w-3 h-3 text-white" />
              </div>
              <span className="font-extrabold text-[11px] tracking-wider text-white">
                BVC SYNTAX HUB
              </span>
            </div>

            {/* Dropdown Menus */}
            {['File', 'Edit', 'Selection', 'View', 'Run', 'Terminal', 'Help'].map((menuKey) => {
              const lower = menuKey.toLowerCase();
              const isOpen = activeMenuDropdown === lower;
              return (
                <div key={menuKey} className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuDropdown(isOpen ? null : lower);
                    }}
                    onMouseEnter={() => {
                      if (activeMenuDropdown && activeMenuDropdown !== lower) {
                        setActiveMenuDropdown(lower);
                      }
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                      isOpen ? 'bg-violet-600/30 text-white' : 'text-zinc-300 hover:text-white hover:bg-zinc-800/60'
                    }`}
                  >
                    {menuKey}
                  </button>

                  {/* Dropdown Menu Items */}
                  {isOpen && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-0 top-full mt-1 w-56 bg-[#12131D] border border-white/[0.12] rounded-xl shadow-2xl py-1.5 z-[100] text-xs animate-in fade-in zoom-in-95 duration-100"
                    >
                      {lower === 'file' && (
                        <>
                          <button onClick={() => { handleCreateFile(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>New File</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+N</kbd>
                          </button>
                          <button onClick={() => { handleCreateFolder(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>New Folder</span>
                          </button>
                          <div className="h-px bg-white/[0.08] my-1" />
                          <button onClick={() => { handleSave(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Save</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+S</kbd>
                          </button>
                          <button onClick={() => { handleDownloadActiveFile(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Download Active File</span> <Download className="w-3 h-3 text-zinc-400" />
                          </button>
                        </>
                      )}
                      {lower === 'edit' && (
                        <>
                          <button onClick={() => { editorRef.current?.trigger('source', 'undo'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Undo</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Z</kbd>
                          </button>
                          <button onClick={() => { editorRef.current?.trigger('source', 'redo'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Redo</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Y</kbd>
                          </button>
                          <div className="h-px bg-white/[0.08] my-1" />
                          <button onClick={() => { editorRef.current?.getAction('actions.find')?.run(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Find in File</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+F</kbd>
                          </button>
                          <button onClick={() => { editorRef.current?.getAction('editor.action.startFindReplaceAction')?.run(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Replace</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+H</kbd>
                          </button>
                          <button onClick={() => { handleFormatCode(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Format Document</span> <kbd className="text-[10px] text-zinc-500 font-mono">Shift+Alt+F</kbd>
                          </button>
                        </>
                      )}
                      {lower === 'selection' && (
                        <>
                          <button onClick={() => { editorRef.current?.getAction('editor.action.selectAll')?.run(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Select All</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+A</kbd>
                          </button>
                          <button onClick={() => { editorRef.current?.getAction('editor.action.copyLinesDownAction')?.run(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Copy Line Down</span> <kbd className="text-[10px] text-zinc-500 font-mono">Shift+Alt+↓</kbd>
                          </button>
                        </>
                      )}
                      {lower === 'view' && (
                        <>
                          <button onClick={() => { setActiveActivity('explorer'); setIsExplorerOpen(true); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Explorer</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Shift+E</kbd>
                          </button>
                          <button onClick={() => { setActiveActivity('search'); setIsExplorerOpen(true); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Global Search</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Shift+F</kbd>
                          </button>
                          <button onClick={() => { setActiveActivity('git'); setIsExplorerOpen(true); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Source Control</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Shift+G</kbd>
                          </button>
                          <button onClick={() => { setActiveActivity('antigravity'); setIsRightPanelOpen(true); setRightPanelTab('ai'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Google Antigravity AI</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Shift+A</kbd>
                          </button>
                          <div className="h-px bg-white/[0.08] my-1" />
                          <button onClick={() => { setIsMinimapEnabled(prev => !prev); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Minimap</span> <span>{isMinimapEnabled ? '✓' : ''}</span>
                          </button>
                          <button onClick={() => { setIsWordWrap(prev => !prev); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Word Wrap</span> <span>{isWordWrap ? '✓' : ''}</span>
                          </button>
                          <button onClick={() => { setIsFullscreen(prev => !prev); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Toggle Fullscreen</span> <kbd className="text-[10px] text-zinc-500 font-mono">F11</kbd>
                          </button>
                        </>
                      )}
                      {lower === 'run' && (
                        <>
                          <button onClick={() => { handleRunCode(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Run Without Debugging</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+Enter</kbd>
                          </button>
                          <button onClick={() => { handleStopExecution(); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Stop Execution</span> <kbd className="text-[10px] text-zinc-500 font-mono">Shift+F5</kbd>
                          </button>
                          <div className="h-px bg-white/[0.08] my-1" />
                          <button onClick={() => { setOutput(""); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Clear Output</span>
                          </button>
                        </>
                      )}
                      {lower === 'terminal' && (
                        <>
                          <button onClick={() => { setIsTerminalOpen(true); setRightPanelTab('output'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Toggle Terminal</span> <kbd className="text-[10px] text-zinc-500 font-mono">Ctrl+`</kbd>
                          </button>
                          <button onClick={() => { setStdin(""); setOutput(""); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Clear Terminal</span>
                          </button>
                          <button onClick={() => { setTerminalDock(d => d === 'bottom' ? 'right' : 'bottom'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Switch Dock Position</span>
                          </button>
                        </>
                      )}
                      {lower === 'help' && (
                        <>
                          <button onClick={() => { alert('BVC SYNTAX HUB Autonomous IDE\nPowered by CE.Judge, Codapi, JDoodle & Local Docker Runners.'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>About BVC SYNTAX HUB</span>
                          </button>
                          <button onClick={() => { alert('Shortcuts:\nCtrl+Enter: Run Code\nCtrl+S: Save\nCtrl+B: Toggle Explorer\nCtrl+`: Toggle Terminal\nShift+Alt+F: Format Document'); setActiveMenuDropdown(null); }} className="w-full text-left px-3 py-1.5 hover:bg-violet-600/20 text-zinc-200 hover:text-white flex items-center justify-between">
                            <span>Keyboard Shortcuts</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Center Breadcrumbs */}
          <div className="hidden lg:flex items-center gap-1.5 text-zinc-400 font-mono text-[11px] truncate max-w-sm">
            <span className="text-zinc-500">BVC SYNTAX HUB</span>
            <span className="text-zinc-600">›</span>
            <span className="text-zinc-400">{activeTask ? activeTask.title : 'ADSC Lab'}</span>
            <span className="text-zinc-600">›</span>
            <span className="text-white font-semibold flex items-center gap-1">
              {activeFile ? (
                <>
                  <span className={`w-1.5 h-1.5 rounded-full ${activeLangConfig.dot}`} />
                  {activeFile.name}
                </>
              ) : 'untitled'}
            </span>
          </div>

          {/* Right: Quick Tools */}
          <div className="flex items-center gap-2">
            {/* Server Selector */}
            <div className="flex items-center gap-1 px-2 py-0.5 bg-zinc-900 border border-white/[0.08] rounded-md text-[11px]">
              <Server className={`w-3 h-3 ${activeServerConfig.iconColor}`} />
              <select
                value={compilerEngine}
                onChange={(e) => setCompilerEngine(e.target.value)}
                className="bg-transparent text-zinc-200 font-semibold focus:outline-none cursor-pointer"
              >
                {compilerServers.map((srv, idx) => (
                  <option key={srv.id} value={srv.id} className="bg-[#10121a]">
                    {idx + 1}. {srv.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div className="flex items-center gap-1 px-2 py-0.5 bg-zinc-900 border border-white/[0.08] rounded-md text-[11px]">
              <span className={`w-1.5 h-1.5 rounded-full ${activeLangConfig.dot}`} />
              <select
                value={activeFile?.language || "python"}
                onChange={handleLanguageDropdownChange}
                disabled={!activeFile}
                className="bg-transparent text-zinc-200 font-semibold focus:outline-none cursor-pointer"
              >
                {(dynamicLanguages.length > 0 ? dynamicLanguages : [
                  { id: "c", name: "C (GCC 13.2)" },
                  { id: "cpp", name: "C++ (G++ 13.2)" },
                  { id: "java", name: "Java (OpenJDK 22)" },
                  { id: "python", name: "Python (3.10)" },
                  { id: "javascript", name: "JavaScript (Node 20)" }
                ]).map((lang) => (
                  <option key={lang.id} value={lang.id} className="bg-[#10121a]">
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Run Code Button */}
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
            )}

            {/* Fullscreen */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Full-screen dragging overlay to prevent Monaco/iframe mouse capture */}
        {activeResizer && (
          <div className="fixed inset-0 z-[100] cursor-col-resize select-none bg-transparent" />
        )}

        {/* WORKSPACE MIDDLE BODY: ACTIVITY BAR + SIDEBAR + EDITOR + CONSOLE + RIGHT PANEL */}
        <div 
          ref={workspaceBodyRef}
          className="flex-1 flex flex-row min-h-0 overflow-hidden relative"
        >
          
          {/* PROFESSIONAL ACTIVITY BAR (48px) */}
          <div className="w-12 bg-[#090A0F] border-r border-white/[0.08] flex flex-col items-center py-2.5 justify-between shrink-0 select-none z-10">
            <div className="flex flex-col items-center gap-2 w-full">
              {/* Explorer (Files) */}
              <button
                onClick={() => {
                  if (activeActivity === 'explorer' && isExplorerOpen) {
                    setIsExplorerOpen(false);
                  } else {
                    setActiveActivity('explorer');
                    setIsExplorerOpen(true);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isExplorerOpen && activeActivity === 'explorer'
                    ? 'text-white bg-violet-600/20'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
                title="Explorer (Ctrl+Shift+E)"
              >
                <Folder className="w-4 h-4" />
                {isExplorerOpen && activeActivity === 'explorer' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Global Workspace Search */}
              <button
                onClick={() => {
                  if (activeActivity === 'search' && isExplorerOpen) {
                    setIsExplorerOpen(false);
                  } else {
                    setActiveActivity('search');
                    setIsExplorerOpen(true);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isExplorerOpen && activeActivity === 'search'
                    ? 'text-white bg-violet-600/20'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
                title="Search Across Files (Ctrl+Shift+F)"
              >
                <Search className="w-4 h-4" />
                {isExplorerOpen && activeActivity === 'search' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Source Control / Local History */}
              <button
                onClick={() => {
                  if (activeActivity === 'git' && isExplorerOpen) {
                    setIsExplorerOpen(false);
                  } else {
                    setActiveActivity('git');
                    setIsExplorerOpen(true);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isExplorerOpen && activeActivity === 'git'
                    ? 'text-white bg-violet-600/20'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
                title="Source Control & Local History (Ctrl+Shift+G)"
              >
                <GitBranch className="w-4 h-4" />
                {isExplorerOpen && activeActivity === 'git' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Run & Debug Configuration */}
              <button
                onClick={() => {
                  if (activeActivity === 'debug' && isExplorerOpen) {
                    setIsExplorerOpen(false);
                  } else {
                    setActiveActivity('debug');
                    setIsExplorerOpen(true);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isExplorerOpen && activeActivity === 'debug'
                    ? 'text-white bg-violet-600/20'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
                title="Run & Debug Cluster Profiles"
              >
                <Bug className="w-4 h-4" />
                {isExplorerOpen && activeActivity === 'debug' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>

              {/* Google Antigravity AI Assistant Trigger */}
              <button
                onClick={() => {
                  if (isRightPanelOpen && rightPanelTab === 'ai') {
                    setIsRightPanelOpen(false);
                  } else {
                    setIsRightPanelOpen(true);
                    setRightPanelTab('ai');
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isRightPanelOpen && rightPanelTab === 'ai'
                    ? 'text-cyan-400 bg-cyan-500/15'
                    : 'text-zinc-500 hover:text-cyan-300 hover:bg-zinc-800/40'
                }`}
                title="Google Antigravity AI Assistant (Ctrl+Shift+A)"
              >
                <Sparkles className="w-4 h-4" />
                {isRightPanelOpen && rightPanelTab === 'ai' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                )}
              </button>

              {/* Extensions & Themes */}
              <button
                onClick={() => {
                  if (activeActivity === 'extensions' && isExplorerOpen) {
                    setIsExplorerOpen(false);
                  } else {
                    setActiveActivity('extensions');
                    setIsExplorerOpen(true);
                  }
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`relative p-2.5 rounded-xl transition-all cursor-pointer group w-9 h-9 flex items-center justify-center ${
                  isExplorerOpen && activeActivity === 'extensions'
                    ? 'text-white bg-violet-600/20'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`}
                title="Themes & IDE Extensions"
              >
                <Boxes className="w-4 h-4" />
                {isExplorerOpen && activeActivity === 'extensions' && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>
            </div>

            {/* Bottom Settings Icon */}
            <div className="flex flex-col items-center gap-2 w-full">
              <button
                onClick={() => {
                  setActiveActivity('extensions');
                  setIsExplorerOpen(true);
                }}
                className="p-2 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40 transition-all cursor-pointer w-9 h-9 flex items-center justify-center"
                title="IDE Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* LEFT SIDEBAR PANEL (FILES / SEARCH / GIT / DEBUG / EXTENSIONS) */}
          {isExplorerOpen && (
            <div 
              style={{ width: `${sidebarWidth}px` }}
              className="bg-[#0c0d14] border-r border-zinc-800/80 flex flex-col shrink-0 animate-in slide-in-from-left duration-200 min-w-[160px] max-w-[480px] overflow-hidden"
              onContextMenu={(e) => handleContextMenu(e, null)}
            >
              {/* SIDEBAR VIEW 1: FILE EXPLORER */}
              {activeActivity === 'explorer' && (
                <>
                  <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a] select-none">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Folder className="w-3 h-3 text-violet-400" />
                      Explorer
                    </span>
                    <div className="flex items-center gap-1 text-zinc-400">
                      <button onClick={handleCreateDefaultAdscFolder} className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-600/20 text-violet-300 border border-violet-500/30 hover:bg-violet-600/35 transition-colors cursor-pointer" title="Create Default ADSC Folder">
                        + ADSC
                      </button>
                      <button onClick={handleCreateFile} className="p-1 hover:text-white hover:bg-zinc-800/80 rounded transition-colors" title="New File">
                        <FilePlus className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={handleCreateFolder} className="p-1 hover:text-white hover:bg-zinc-800/80 rounded transition-colors" title="New Folder">
                        <FolderPlus className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => window.location.reload()} className="p-1 hover:text-white hover:bg-zinc-800/80 rounded transition-colors" title="Refresh">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Filter files */}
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

                  {/* Tree list with right-click context menu */}
                  <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                    {renderTree(fileSystem)}
                  </div>
                </>
              )}

              {/* SIDEBAR VIEW 2: GLOBAL WORKSPACE SEARCH */}
              {activeActivity === 'search' && (
                <div className="flex-1 flex flex-col min-h-0 bg-[#0c0d14]">
                  <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a] select-none">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Search className="w-3 h-3 text-cyan-400" />
                      Search Workspace
                    </span>
                    <button 
                      onClick={() => setGlobalSearchCaseSensitive(!globalSearchCaseSensitive)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors ${globalSearchCaseSensitive ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'text-zinc-500 border-zinc-800 hover:text-zinc-300'}`}
                      title="Match Case (Aa)"
                    >
                      Aa
                    </button>
                  </div>
                  <div className="p-2.5 border-b border-zinc-800 bg-[#0c0d14]">
                    <input
                      type="text"
                      autoFocus
                      value={globalSearchQuery}
                      onChange={(e) => setGlobalSearchQuery(e.target.value)}
                      placeholder="Search across all files in workspace..."
                      className="w-full px-3 py-1.5 text-xs rounded-xl bg-zinc-950 text-white border border-zinc-800 focus:outline-none focus:border-cyan-400 placeholder-zinc-600 font-mono"
                    />
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {globalSearchQuery.trim() ? (
                      (() => {
                        const results = searchInFileSystem(fileSystem, globalSearchQuery, globalSearchCaseSensitive);
                        return results.length > 0 ? (
                          <div className="space-y-1.5">
                            <div className="text-[10px] text-zinc-500 font-mono px-1">
                              {results.length} results found
                            </div>
                            {results.map((res, idx) => (
                              <div
                                key={idx}
                                onClick={() => {
                                  setActiveFileId(res.fileId);
                                  setTimeout(() => {
                                    editorRef.current?.revealLineInCenter(res.lineNumber);
                                    editorRef.current?.setPosition({ lineNumber: res.lineNumber, column: 1 });
                                  }, 50);
                                }}
                                className="p-2 rounded-lg bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800 text-xs cursor-pointer transition-all group"
                              >
                                <div className="flex items-center justify-between text-[11px] font-bold text-violet-300">
                                  <span>{res.fileName}</span>
                                  <span className="text-[10px] text-zinc-500 font-mono">Ln {res.lineNumber}</span>
                                </div>
                                <div className="text-[11px] text-zinc-400 font-mono truncate mt-0.5 group-hover:text-zinc-200">
                                  {res.lineText}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-zinc-500 text-xs">
                            No matching lines found.
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-8 text-zinc-600 text-xs">
                        Type a query above to search all workspace files.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SIDEBAR VIEW 3: SOURCE CONTROL & LOCAL HISTORY */}
              {activeActivity === 'git' && (
                <div className="flex-1 flex flex-col min-h-0 bg-[#0c0d14]">
                  <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a] select-none">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <GitBranch className="w-3 h-3 text-emerald-400" />
                      Source Control
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      main
                    </span>
                  </div>
                  <div className="p-3 border-b border-zinc-800 bg-[#0c0d14] space-y-2">
                    <form onSubmit={handleCommitWorkspace} className="space-y-2">
                      <textarea
                        value={commitMessage}
                        onChange={(e) => setCommitMessage(e.target.value)}
                        placeholder="Commit message (e.g., Completed BST search algorithm)..."
                        rows={2}
                        className="w-full p-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 resize-none font-sans"
                      />
                      <button
                        type="submit"
                        disabled={!commitMessage.trim()}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-black text-xs font-black rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <GitCommit className="w-3.5 h-3.5" />
                        <span>Commit to Local Workspace</span>
                      </button>
                    </form>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                      Revision Timeline ({workspaceCommits.length})
                    </span>
                    {workspaceCommits.map((cmt) => (
                      <div key={cmt.id} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs space-y-1">
                        <div className="font-bold text-zinc-200">{cmt.message}</div>
                        <div className="text-[10px] font-mono text-zinc-500 flex items-center justify-between">
                          <span>{cmt.timestamp} • {cmt.date}</span>
                          <span className="text-emerald-400">{cmt.filesCount} files</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SIDEBAR VIEW 4: RUN & DEBUG PROFILES */}
              {activeActivity === 'debug' && (
                <div className="flex-1 flex flex-col min-h-0 bg-[#0c0d14]">
                  <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a] select-none">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Bug className="w-3 h-3 text-rose-400" />
                      Run & Debug
                    </span>
                  </div>
                  <div className="p-3 overflow-y-auto space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                      <div className="font-bold text-zinc-200">Execution Cluster Engine</div>
                      <div className="text-[11px] text-zinc-400">Active Node: <strong className="text-emerald-400">{lastEngineUsed}</strong></div>
                      {engineMemory && (
                        <div className="text-[11px] text-zinc-400">Memory Footprint: <span className="font-mono text-cyan-300">{engineMemory}</span></div>
                      )}
                      <button
                        onClick={() => handleRunCode()}
                        disabled={isRunning}
                        className="w-full py-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-black" />
                        <span>Start Execution (Ctrl+↵)</span>
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Compiler Servers</span>
                      {compilerServers.map(srv => (
                        <div key={srv.id} className="p-2 rounded-lg bg-zinc-900/50 border border-zinc-800 flex items-center justify-between text-[11px]">
                          <span className="text-zinc-200">{srv.name}</span>
                          <span className="font-mono text-emerald-400">{srv.ping}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SIDEBAR VIEW 5: THEMES & EXTENSIONS */}
              {activeActivity === 'extensions' && (
                <div className="flex-1 flex flex-col min-h-0 bg-[#0c0d14]">
                  <div className="h-9 flex items-center justify-between px-3 border-b border-zinc-800/80 bg-[#0f111a] select-none">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Boxes className="w-3 h-3 text-amber-400" />
                      Settings & Themes
                    </span>
                  </div>
                  <div className="p-3 overflow-y-auto space-y-4 text-xs">
                    {/* Theme Selector */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Editor Theme
                      </label>
                      <div className="grid grid-cols-1 gap-1.5">
                        {[
                          { id: 'vs-dark', label: 'VS Code Dark+ (Standard)' },
                          { id: 'antigravity-dark', label: 'Google Antigravity Dark (Cyber Charcoal)' },
                          { id: 'vs', label: 'VS Code Light' }
                        ].map(t => (
                          <button
                            key={t.id}
                            onClick={() => {
                              setEditorTheme(t.id);
                              try { localStorage.setItem('bvcec-codespace-theme', t.id); } catch (e) {}
                            }}
                            className={`p-2.5 rounded-xl border text-left font-medium transition-all cursor-pointer flex items-center justify-between ${
                              editorTheme === t.id
                                ? 'bg-violet-600/20 text-white border-violet-500/50 shadow-sm'
                                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white hover:bg-zinc-900'
                            }`}
                          >
                            <span>{t.label}</span>
                            {editorTheme === t.id && <Check className="w-3.5 h-3.5 text-violet-400" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Editor Features Toggle */}
                    <div className="space-y-2 pt-2 border-t border-zinc-800">
                      <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Editor Capabilities
                      </label>
                      
                      <div className="space-y-2">
                        {/* Minimap */}
                        <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                          <span>Minimap Navigation</span>
                          <button
                            onClick={() => setIsMinimapEnabled(!isMinimapEnabled)}
                            className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono transition-colors ${isMinimapEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'}`}
                          >
                            {isMinimapEnabled ? 'ON' : 'OFF'}
                          </button>
                        </div>

                        {/* Word Wrap */}
                        <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                          <span>Word Wrap (Alt+Z)</span>
                          <button
                            onClick={() => setIsWordWrap(!isWordWrap)}
                            className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono transition-colors ${isWordWrap ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'}`}
                          >
                            {isWordWrap ? 'ON' : 'OFF'}
                          </button>
                        </div>

                        {/* Auto Fallback */}
                        <div className="flex items-center justify-between p-2 rounded-lg bg-zinc-950 border border-zinc-800">
                          <span>Auto Compiler Backup</span>
                          <button
                            onClick={() => setAutoFallback(!autoFallback)}
                            className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono transition-colors ${autoFallback ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'}`}
                          >
                            {autoFallback ? 'ON' : 'OFF'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DRAGGABLE RESIZER 1 */}
          {isExplorerOpen && (
            <div
              onMouseDown={startResizingSidebar}
              onTouchStart={startResizingSidebar}
              onDoubleClick={() => {
                setSidebarWidth(220);
                try { localStorage.setItem('bvcec-codespace-sidebar-width', '220'); } catch (e) {}
                setTimeout(() => editorRef.current?.layout(), 50);
              }}
              className={`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 ${
                activeResizer === 'sidebar'
                  ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                  : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
              }`}
              title="Drag to adjust sidebar width (Double-click to reset)"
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
                      className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs font-medium cursor-pointer transition-all border-b-2 ${
                        isActive
                          ? 'bg-[#12131D] text-white border-violet-500 font-semibold shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border-transparent'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${langColor.dot}`} />
                      <span className="truncate max-w-[130px]">{f.name}</span>
                    </div>
                  );
                })}

                <button
                  onClick={handleCreateFile}
                  className="p-1 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/60 rounded-md transition-colors"
                  title="New File (Ctrl+N)"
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
                  title="Format Document (Shift+Alt+F)"
                >
                  <Braces className="w-3.5 h-3.5" />
                </button>

                {/* Word Wrap Toggle */}
                <button
                  onClick={() => setIsWordWrap(!isWordWrap)}
                  className={`p-1.5 rounded-lg transition-colors ${isWordWrap ? 'text-violet-400 bg-zinc-800' : 'hover:text-white hover:bg-zinc-800'}`}
                  title="Toggle Word Wrap (Alt+Z)"
                >
                  <Code2 className="w-3.5 h-3.5" />
                </button>

                {/* Minimap Toggle */}
                <button
                  onClick={() => setIsMinimapEnabled(!isMinimapEnabled)}
                  className={`p-1.5 rounded-lg transition-colors ${isMinimapEnabled ? 'text-cyan-400 bg-zinc-800' : 'hover:text-white hover:bg-zinc-800'}`}
                  title="Toggle Minimap"
                >
                  <Eye className="w-3.5 h-3.5" />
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
                    className={`p-1.5 rounded-lg transition-colors ${isTerminalOpen ? 'text-cyan-400 bg-zinc-800' : 'hover:text-white hover:bg-zinc-800'}`}
                    title="Toggle Terminal (Ctrl+`)"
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
                  theme={editorTheme}
                  value={activeFile.code}
                  onChange={handleEditorChange}
                  onMount={(editor, monaco) => {
                    editorRef.current = editor;
                    editor.onDidChangeCursorPosition((e) => {
                      setCursorPos({ ln: e.position.lineNumber, col: e.position.column });
                    });
                    // Define Google Antigravity dark theme
                    try {
                      monaco.editor.defineTheme('antigravity-dark', {
                        base: 'vs-dark',
                        inherit: true,
                        rules: [
                          { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
                          { token: 'keyword', foreground: '38bdf8', fontStyle: 'bold' },
                          { token: 'string', foreground: '34d399' },
                          { token: 'number', foreground: 'fbbf24' },
                          { token: 'type', foreground: 'a78bfa' },
                          { token: 'function', foreground: '818cf8' }
                        ],
                        colors: {
                          'editor.background': '#07080c',
                          'editor.foreground': '#f1f5f9',
                          'editorCursor.foreground': '#06b6d4',
                          'editor.lineHighlightBackground': '#0f111a',
                          'editorLineNumber.foreground': '#475569',
                          'editorLineNumber.activeForeground': '#38bdf8',
                          'editor.selectionBackground': '#2563eb35'
                        }
                      });
                      if (editorTheme === 'antigravity-dark') {
                        monaco.editor.setTheme('antigravity-dark');
                      }
                    } catch (e) {}
                  }}
                  options={{
                    minimap: { enabled: isMinimapEnabled },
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
                <span className={`w-1.5 h-1.5 rounded-full ${activeLangConfig.dot}`} />
                {activeFile ? `${LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language} v${LANGUAGE_VERSIONS[activeFile.language] || ''}` : "No file"}
              </span>
              <span className="text-zinc-700">|</span>
              <span>UTF-8</span>
              <span className="text-zinc-700">|</span>
              <span>Spaces: 4</span>
              <span className="text-zinc-700">|</span>
              <span>Ln {cursorPos.ln}, Col {cursorPos.col}</span>
              <span className="text-zinc-700">|</span>
              <span>Minimap: {isMinimapEnabled ? 'On' : 'Off'}</span>
              <span className="text-zinc-700">|</span>
              <span className="text-zinc-300 font-mono">Theme: {editorTheme}</span>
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
                className={`h-1.5 hover:h-2 transition-all cursor-row-resize select-none relative z-10 group shrink-0 ${
                  activeResizer === 'terminal-height'
                    ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]'
                    : 'bg-[#0f111a] hover:bg-emerald-500/70 border-y border-zinc-800/90'
                }`}
                title="Drag to resize terminal height (Double-click to reset)"
              >
                <div className="w-10 h-0.5 mx-auto rounded-full bg-zinc-600 group-hover:bg-white transition-all" />
              </div>
            )}

            {/* UNIFIED OUTPUT CONSOLE (DOCKED AT BOTTOM OF EDITOR) */}
            {terminalDock === 'bottom' && isTerminalOpen && (
              <div 
                style={{ height: `${terminalHeight}px` }} 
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
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "output"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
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
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "stdin"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Input (stdin)</span>
                      {stdin && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Custom stdin configured" />}
                    </button>

                    {/* Diagnostics Tab */}
                    <button
                      onClick={() => setRightPanelTab("diagnostics")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "diagnostics"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Diagnostics</span>
                    </button>
                  </div>

                  {/* Terminal Toolbar Actions */}
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                    {/* Exit Code Badge */}
                    {exitCode !== null && (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${
                        exitCode === 0 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${exitCode === 0 ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        {exitCode === 0 ? 'Exit 0: Success' : `Exit ${exitCode}: Error`}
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
                      title="Hide Terminal (Ctrl+`)"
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
                              ? `Input [${interactiveState.currentPromptIndex + 1}/${interactiveState.prompts.length}]:`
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
                              ? `Type value for "${interactiveState.prompts[interactiveState.currentPromptIndex]}" & press Enter...`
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

          {/* RIGHT SIDE PANEL: GOOGLE ANTIGRAVITY AI & PROBLEM SPECIFICATIONS */}
          {terminalDock === 'bottom' && isRightPanelOpen && (
            <>
              {/* DRAGGABLE RESIZER 2: BETWEEN CODING AREA & RIGHT PANEL */}
              <div
                onMouseDown={startResizingOutput}
                onTouchStart={startResizingOutput}
                onDoubleClick={() => {
                  setOutputWidth(380);
                  try { localStorage.setItem('bvcec-codespace-output-width', '380'); } catch (e) {}
                  setTimeout(() => editorRef.current?.layout(), 50);
                }}
                className={`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 ${
                  activeResizer === 'output'
                    ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                    : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
                }`}
                title="Drag to resize panel (Double-click to reset)"
              >
                <div className="w-0.5 h-6 rounded-full bg-zinc-600 group-hover:bg-white group-hover:h-10 transition-all" />
              </div>

              {/* RIGHT CONTEXTUAL INFORMATION PANEL */}
              <div 
                style={{ width: `${outputWidth}px` }}
                className="bg-[#0c0d14] border-l border-zinc-800/90 flex flex-col shrink-0 min-w-[280px] max-w-[620px] overflow-hidden"
              >
                {/* Panel Header */}
                <div className="h-9 bg-[#0A0C13] border-b border-white/[0.08] px-2.5 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setRightPanelTab("ai")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "ai"
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Google Antigravity AI</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("problem")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "problem"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-violet-400" />
                      <span>Problem Details</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("diagnostics")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "diagnostics"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Telemetry</span>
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
                  {rightPanelTab === "ai" ? (
                    <div className="flex flex-col h-full space-y-3">
                      {/* Antigravity AI Badge */}
                      <div className="p-3 bg-gradient-to-r from-cyan-950/40 via-[#0A101D] to-indigo-950/30 border border-cyan-500/30 rounded-xl space-y-1.5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold font-mono text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider">
                            <Sparkles className="w-3 h-3 text-cyan-400" />
                            Antigravity Socratic AI
                          </span>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                            Diff Safe Mode
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-300 leading-relaxed">
                          Antigravity assists with logic, error diagnostics, and optimization. All suggestions show a <strong>Diff Preview</strong> for your review before applying.
                        </p>
                      </div>

                      {/* Quick Action Chips */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAskAiSidebar("Explain my current code logic step-by-step and highlight key algorithmic concepts.")}
                          className="p-2 rounded-xl bg-zinc-900/80 hover:bg-cyan-500/15 border border-zinc-800 hover:border-cyan-500/30 text-left transition-all text-[11px] font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Explain Code</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (output && (output.includes("❌") || output.includes("Error"))) {
                              handleAskAiSidebar("Please analyze this compiler error and guide me on how to fix it without spoiling the solution.");
                            } else {
                              handleAskAiSidebar("Analyze my code for potential boundary issues, runtime crashes, and edge cases.");
                            }
                          }}
                          className="p-2 rounded-xl bg-zinc-900/80 hover:bg-rose-500/15 border border-zinc-800 hover:border-rose-500/30 text-left transition-all text-[11px] font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Bug className="w-3.5 h-3.5 text-rose-400" />
                          <span>Find & Explain Errors</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenOptimize}
                          className="p-2 rounded-xl bg-zinc-900/80 hover:bg-amber-500/15 border border-zinc-800 hover:border-amber-500/30 text-left transition-all text-[11px] font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5 text-amber-400" />
                          <span>Optimize (Big-O)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAskAiSidebar("Generate 3 boundary test case inputs and expected outputs for this problem.")}
                          className="p-2 rounded-xl bg-zinc-900/80 hover:bg-emerald-500/15 border border-zinc-800 hover:border-emerald-500/30 text-left transition-all text-[11px] font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Test Case Generator</span>
                        </button>
                      </div>

                      {/* Chat Messages Stream */}
                      <div className="flex-1 overflow-y-auto space-y-2 pr-1" style={{ scrollbarWidth: "thin" }}>
                        {aiSidebarMessages.map(msg => (
                          <div key={msg.id} className={`p-3 rounded-xl ${msg.sender === 'user' ? 'bg-violet-600/20 text-white ml-4 border border-violet-500/20' : 'bg-zinc-950 border border-zinc-800 text-zinc-200 mr-2'}`}>
                            <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                              {msg.sender === 'user' ? <span>You</span> : <span className="text-cyan-400 flex items-center gap-1"><Sparkles className="w-2.5 h-2.5" /> Antigravity AI</span>}
                            </div>
                            <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* AI Input Form */}
                      <form onSubmit={(e) => { e.preventDefault(); handleAskAiSidebar(); }} className="flex items-center gap-1.5 pt-2 border-t border-zinc-800">
                        <input
                          type="text"
                          value={aiSidebarInput}
                          onChange={(e) => setAiSidebarInput(e.target.value)}
                          placeholder="Ask Antigravity about your code..."
                          className="flex-1 px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-400"
                        />
                        <button type="submit" disabled={!aiSidebarInput.trim()} className="p-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-lg transition-all cursor-pointer">
                          <Send className="w-3 h-3" />
                        </button>
                      </form>
                    </div>
                  ) : rightPanelTab === "problem" ? (
                    activeTask ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1.5">
                          <div className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                            Exp {activeTask.experimentNumber} • {activeTask.subject?.name || 'Lab'}
                          </div>
                          <h3 className="font-bold text-white text-sm">{activeTask.title}</h3>
                          <p className="text-[11px] text-zinc-400">
                            Faculty: <strong className="text-zinc-200">{activeTask.faculty?.fullName || 'Faculty'}</strong> • Section: <strong className="text-zinc-200">{activeTask.section?.name || 'CSE-A'}</strong>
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
                                className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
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
                className={`hidden md:flex items-center justify-center w-1.5 hover:w-2 transition-all cursor-col-resize select-none relative z-10 group shrink-0 ${
                  activeResizer === 'output'
                    ? 'bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,0.9)]'
                    : 'bg-[#0f111a] hover:bg-violet-600/70 border-x border-zinc-800/90'
                }`}
                title="Drag to resize Output slide (Double-click to reset)"
              >
                <div className="w-0.5 h-6 rounded-full bg-zinc-600 group-hover:bg-white group-hover:h-10 transition-all" />
              </div>

              {/* RIGHT SIDE PRO OUTPUT SLIDE */}
              <div 
                style={{ width: `${outputWidth}px` }}
                className="w-full md:w-auto bg-[#0c0d14] border-t md:border-t-0 md:border-l border-zinc-800/90 flex flex-col shrink-0 min-w-[240px] max-w-[850px]"
              >
                {/* Titlebar */}
                <div className="h-9 bg-[#0A0C13] border-b border-white/[0.08] px-2.5 flex items-center justify-between shrink-0 select-none">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setRightPanelTab("output")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "output"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                      <span>CONSOLE</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("stdin")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "stdin"
                          ? "bg-violet-600/25 text-violet-300 border border-violet-500/35"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400" />
                      <span>Input</span>
                    </button>
                    <button
                      onClick={() => setRightPanelTab("ai")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        rightPanelTab === "ai"
                          ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Antigravity</span>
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

      {/* GOOGLE ANTIGRAVITY AI DIFF PREVIEW MODAL */}
      {antigravityDiffModal.isOpen && (
        <div className="fixed inset-0 bg-black/85 z-[10002] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#0f1017] border border-cyan-500/40 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-zinc-800 bg-[#121422] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm flex items-center gap-2">
                    <span>{antigravityDiffModal.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                      Antigravity Diff Review
                    </span>
                  </h3>
                  <p className="text-[11px] text-zinc-400">{antigravityDiffModal.description}</p>
                </div>
              </div>
              <button
                onClick={() => setAntigravityDiffModal(prev => ({ ...prev, isOpen: false }))}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Side-by-side comparison */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#090A0F]">
              <div className="space-y-1.5 flex flex-col">
                <div className="text-xs font-bold text-rose-400 flex items-center justify-between px-2 py-1 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                  <span>Current Code (Your Version)</span>
                  <span className="text-[10px] font-mono">Unchanged</span>
                </div>
                <pre className="flex-1 bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-mono text-xs text-zinc-300 overflow-x-auto leading-relaxed">
                  {antigravityDiffModal.originalCode}
                </pre>
              </div>

              <div className="space-y-1.5 flex flex-col">
                <div className="text-xs font-bold text-emerald-400 flex items-center justify-between px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <span>AI Proposed Code (Antigravity Recommendation)</span>
                  <span className="text-[10px] font-mono text-emerald-400">Review Before Applying</span>
                </div>
                <pre className="flex-1 bg-zinc-950 p-3 rounded-xl border border-emerald-500/30 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]">
                  {antigravityDiffModal.proposedCode}
                </pre>
              </div>
            </div>

            {/* Safety Notice & Action Buttons */}
            <div className="px-5 py-3 border-t border-zinc-800 bg-[#121422] flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Student Protection: AI will NEVER overwrite your code without your approval.</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAntigravityDiffModal(prev => ({ ...prev, isOpen: false }))}
                  className="px-4 py-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors font-semibold"
                >
                  Reject & Keep My Code
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (antigravityDiffModal.onAccept) antigravityDiffModal.onAccept();
                  }}
                  className="px-5 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-black rounded-xl shadow-lg transition-all cursor-pointer"
                >
                  Approve & Apply to Editor ↵
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP CONTEXT MENU */}
      {contextMenu.isOpen && (
        <div 
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-[10001] w-48 bg-[#12131D] border border-white/[0.12] rounded-xl shadow-2xl py-1 text-xs select-none animate-in fade-in duration-100"
        >
          {contextMenu.targetNode?.type === 'file' ? (
            <>
              <button
                onClick={() => {
                  setActiveFileId(contextMenu.targetNode.id);
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center gap-2"
              >
                <FileCode2 className="w-3.5 h-3.5 text-violet-400" />
                <span>Open File</span>
              </button>
              <button
                onClick={(e) => {
                  handleOpenRenameFile(contextMenu.targetNode, e);
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Rename</span>
                </div>
                <span className="text-[10px] text-zinc-500">F2</span>
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(contextMenu.targetNode.name);
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                  alert(`Copied "${contextMenu.targetNode.name}" to clipboard`);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5 text-amber-400" />
                <span>Copy File Name</span>
              </button>
              <button
                onClick={() => {
                  handleDownloadActiveFile();
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download</span>
              </button>
              <div className="h-px bg-white/[0.08] my-1" />
              <button
                onClick={(e) => {
                  handleOpenDeleteFile(contextMenu.targetNode, e);
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Delete</span>
                </div>
                <span className="text-[10px] text-zinc-500">Del</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  handleCreateFile();
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center gap-2"
              >
                <FilePlus className="w-3.5 h-3.5 text-cyan-400" />
                <span>New File...</span>
              </button>
              <button
                onClick={() => {
                  handleCreateFolder();
                  setContextMenu(prev => ({ ...prev, isOpen: false }));
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center gap-2"
              >
                <FolderPlus className="w-3.5 h-3.5 text-violet-400" />
                <span>New Folder...</span>
              </button>
              {contextMenu.targetNode && (
                <>
                  <div className="h-px bg-white/[0.08] my-1" />
                  <button
                    onClick={(e) => {
                      handleOpenRenameFolder(contextMenu.targetNode, e);
                      setContextMenu(prev => ({ ...prev, isOpen: false }));
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-violet-600/25 text-zinc-200 hover:text-white flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Rename Folder</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">F2</span>
                  </button>
                  <button
                    onClick={(e) => {
                      handleOpenDeleteFolder(contextMenu.targetNode, e);
                      setContextMenu(prev => ({ ...prev, isOpen: false }));
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Delete Folder</span>
                    </div>
                    <span className="text-[10px] text-zinc-500">Del</span>
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}
