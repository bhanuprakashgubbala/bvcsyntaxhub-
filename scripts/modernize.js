const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const targetPath = path.join(__dirname, '../src/app/user/codespace/page.js');
let code = fs.readFileSync(targetPath, 'utf8');

console.log('Original length:', code.length);

// 1. Update lucide imports
if (!code.includes('PanelBottom')) {
  code = code.replace(
    "FileCheck\n} from 'lucide-react';",
    "FileCheck,\n  Square,\n  PanelBottom,\n  PanelRight,\n  Columns,\n  Rows\n} from 'lucide-react';"
  );
}

// 2. Add layout states
const stateTarget = "const [isExplorerOpen, setIsExplorerOpen] = useState(true);";
if (!code.includes('terminalDock')) {
  const newStates = `const [isExplorerOpen, setIsExplorerOpen] = useState(true);

  // Pro IDE Layout Configuration: Bottom dock (VS Code standard) vs Right dock (Split view)
  const [terminalDock, setTerminalDock] = useState('bottom'); // 'bottom' | 'right'
  const [terminalHeight, setTerminalHeight] = useState(250);   // Height in px for bottom terminal
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [activeActivity, setActiveActivity] = useState('explorer'); // 'explorer' | 'problem' | 'ai' | 'terminal' | 'settings'`;
  code = code.replace(stateTarget, newStates);
}

// 3. Restore saved terminal dock and height
const restoreTarget = "const savedOutput = localStorage.getItem('bvcec-codespace-output-width');";
if (!code.includes('bvcec-codespace-terminal-dock')) {
  const newRestore = `const savedOutput = localStorage.getItem('bvcec-codespace-output-width');
      const savedDock = localStorage.getItem('bvcec-codespace-terminal-dock');
      if (savedDock === 'bottom' || savedDock === 'right') setTerminalDock(savedDock);
      const savedHeight = localStorage.getItem('bvcec-codespace-terminal-height');
      if (savedHeight) {
        const th = parseInt(savedHeight, 10);
        if (!isNaN(th) && th >= 120 && th <= 600) setTerminalHeight(th);
      }`;
  code = code.replace(restoreTarget, newRestore);
}

// 4. Add startResizingTerminalHeight and handleStopExecution
const resizeTarget = "const startResizingOutput = (e) => {";
if (!code.includes('startResizingTerminalHeight')) {
  const newResizeFuncs = `const startResizingTerminalHeight = (e) => {
    e.preventDefault();
    setActiveResizer('terminal-height');
  };

  const handleStopExecution = () => {
    setIsRunning(false);
    setOutput(prev => (prev ? \`\${prev}\\n\\n[Execution halted by user]\` : '[Execution halted by user]'));
    setExitCode(130);
  };

  const startResizingOutput = (e) => {`;
  code = code.replace(resizeTarget, newResizeFuncs);
}

// 5. Update handleMouseMove for terminal-height
const mouseMoveTarget = "} else if (activeResizer === 'output') {";
if (!code.includes("activeResizer === 'terminal-height'")) {
  const newMouseMove = `} else if (activeResizer === 'terminal-height') {
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const newHeight = Math.max(120, Math.min(550, rect.bottom - clientY));
        setTerminalHeight(Math.round(newHeight));
      } else if (activeResizer === 'output') {`;
  code = code.replace(mouseMoveTarget, newMouseMove);
}

// 6. Save terminalHeight in handleMouseUp
const mouseUpTarget = "localStorage.setItem('bvcec-codespace-output-width', String(outputWidth));";
if (!code.includes("bvcec-codespace-terminal-height")) {
  const newMouseUp = `localStorage.setItem('bvcec-codespace-output-width', String(outputWidth));
        localStorage.setItem('bvcec-codespace-terminal-height', String(terminalHeight));`;
  code = code.replace(mouseUpTarget, newMouseUp);
}

// 7. Auto-open right panel when task changes
const taskEffectTarget = "const [activeTaskId, setActiveTaskId] = useState(queryTaskId || null);";
if (!code.includes("setIsRightPanelOpen(true);\\n      setRightPanelTab('problem');")) {
  const newTaskEffect = `const [activeTaskId, setActiveTaskId] = useState(queryTaskId || null);

  useEffect(() => {
    if (activeTaskId) {
      setIsRightPanelOpen(true);
      setRightPanelTab('problem');
    }
  }, [activeTaskId]);`;
  code = code.replace(taskEffectTarget, newTaskEffect);
}

// 8. Auto-open terminal on handleRunCode
const runCodeTarget = "const effectiveStdin = cleanExplicitStdin !== null ? cleanExplicitStdin : (typeof stdin === 'string' ? stdin : '');";
if (!code.includes("if (terminalDock === 'bottom' && !isTerminalOpen)")) {
  const newRunOpen = `const effectiveStdin = cleanExplicitStdin !== null ? cleanExplicitStdin : (typeof stdin === 'string' ? stdin : '');
    if (terminalDock === 'bottom' && !isTerminalOpen) setIsTerminalOpen(true);
    if (terminalDock === 'right' && isOutputCollapsed) setIsOutputCollapsed(false);`;
  code = code.replace(runCodeTarget, newRunOpen);
}

// Validate syntax so far with babel
try {
  parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Stage 1 Syntax Valid');
} catch (err) {
  console.error('✗ Stage 1 Parse Error:', err.message);
  process.exit(1);
}

fs.writeFileSync(targetPath, code);
console.log('Stage 1 Applied successfully.');
