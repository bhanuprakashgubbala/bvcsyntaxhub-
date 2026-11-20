"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Editor from '@monaco-editor/react';
import { 
  FolderPlus, 
  FilePlus, 
  Search, 
  RefreshCw, 
  Minimize2,
  Maximize2, 
  Play, 
  FileCode2, 
  FolderOpen, 
  Folder, 
  ChevronRight, 
  ChevronDown, 
  Maximize, 
  Minimize, 
  Terminal, 
  Clock, 
  Trash2, 
  Edit2, 
  Cpu, 
  GraduationCap, 
  Sparkles, 
  Bot, 
  Zap, 
  Lightbulb, 
  Send, 
  Copy, 
  Check, 
  Wrench, 
  FileText,
  BookOpen,
  Award,
  AlertCircle,
  CheckCircle2,
  ListTodo,
  ArrowLeft,
  Calendar,
  User,
  Building,
  X,
  ChevronUp,
  CheckCheck,
  Lock,
  ArrowRight,
  Activity,
  Server,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sliders,
  Braces,
  Code2,
  Printer,
  Download,
  AlertTriangle,
  History,
  FileCheck,
  CheckSquare,
  EyeOff,
  Eye,
  HelpCircle,
  Share2,
  ExternalLink,
  GitCompare,
  Boxes,
  Bug,
  GitCommit,
  GitBranch,
  Target,
  Settings,
  Square,
  PanelBottom,
  PanelRight,
  Columns,
  Rows
} from 'lucide-react';
import AIChatDrawer from '@/components/AIChatDrawer';
import { analyzeCode } from '@/utils/codeAnalyzer';
import { extractInteractivePrompts, reconstructTerminalSession } from '@/lib/compiler/terminalInteractive';
export { extractInteractivePrompts, reconstructTerminalSession };

const LANGUAGE_VERSIONS = {
  python: "3.10.15",
  javascript: "20.17.0",
  cpp: "13.2.0",
  c: "13.2.0",
  java: "22.0.0",
  typescript: "5.6.2",
  go: "1.23.1",
  rust: "1.81.0"
};

const LANGUAGE_DISPLAY_NAME = {
  python: "Python",
  javascript: "JavaScript",
  cpp: "C++",
  c: "C",
  java: "Java",
  typescript: "TypeScript",
  go: "Go",
  rust: "Rust"
};

const LANGUAGE_COLORS = {
  python: { text: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30", dot: "bg-blue-400" },
  java: { text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30", dot: "bg-orange-400" },
  cpp: { text: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30", dot: "bg-cyan-400" },
  c: { text: "text-zinc-300", bg: "bg-zinc-500/10", border: "border-zinc-500/30", dot: "bg-zinc-400" },
  javascript: { text: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30", dot: "bg-yellow-400" },
  typescript: { text: "text-blue-300", bg: "bg-blue-500/10", border: "border-blue-500/30", dot: "bg-blue-300" },
  go: { text: "text-teal-400", bg: "bg-teal-500/10", border: "border-teal-500/30", dot: "bg-teal-400" },
  rust: { text: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/30", dot: "bg-amber-500" }
};

const COMPILER_SERVERS = [
  { id: "default", name: "Default Server", badge: "Primary Local", ping: "12ms", desc: "Isolated Docker Node", iconColor: "text-emerald-400" },
  { id: "onlinecompiler", name: "OnlineCompiler.io", badge: "Cloud Fast", ping: "45ms", desc: "Multi-Language Cloud", iconColor: "text-cyan-400" },
  { id: "jdoodle", name: "JDoodle Server", badge: "Production", ping: "110ms", desc: "Industrial Sandbox", iconColor: "text-amber-400" },
  { id: "codapi", name: "Codapi Server", badge: "Micro-VM", ping: "78ms", desc: "Sandboxed Web Runner", iconColor: "text-violet-400" },
  { id: "ce_judge", name: "CE.Judge Server", badge: "Judge Engine", ping: "90ms", desc: "ACM/ICPC Competitive", iconColor: "text-rose-400" }
];

const STDIN_PRESETS = [
  { label: "Single Number", value: "42" },
  { label: "Int Array (5 items)", value: "5\n10 20 30 40 50" },
  { label: "String Line", value: "Hello Nextgen Labs" },
  { label: "2D Matrix (3x3)", value: "3 3\n1 2 3\n4 5 6\n7 8 9" }
];

const DEFAULT_CODE = {
  python: "",
  javascript: "",
  java: "",
  cpp: "",
  c: "",
  typescript: "",
  go: "",
  rust: ""
};

// Helper to guess language from extension
const getLanguageFromFilename = (filename) => {
  const f = filename.toLowerCase();
  if (f.endsWith('.py')) return 'python';
  if (f.endsWith('.js') || f.endsWith('.mjs')) return 'javascript';
  if (f.endsWith('.ts')) return 'typescript';
  if (f.endsWith('.java')) return 'java';
  if (f.endsWith('.cpp') || f.endsWith('.cc') || f.endsWith('.cxx')) return 'cpp';
  if (f.endsWith('.c')) return 'c';
  if (f.endsWith('.go')) return 'go';
  if (f.endsWith('.rs')) return 'rust';
  return 'python'; // Default
};

function CodespaceContent() {
  const searchParams = useSearchParams();
  const queryTaskId = searchParams?.get('taskId');

  // Academic Lab Task & Observation States
  const [activeTaskId, setActiveTaskId] = useState(queryTaskId || null);

  useEffect(() => {
    if (activeTaskId) {
      setIsRightPanelOpen(true);
      setRightPanelTab('problem');
    }
  }, [activeTaskId]);
  const [activeTask, setActiveTask] = useState(null);
  const [activeObservation, setActiveObservation] = useState(null);
  const [isTaskLoading, setIsTaskLoading] = useState(false);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [showTaskInstructions, setShowTaskInstructions] = useState(false);
  const [isObservationModalOpen, setIsObservationModalOpen] = useState(false);
  const [isSubmittingObservation, setIsSubmittingObservation] = useState(false);
  const [observationSuccess, setObservationSuccess] = useState(null);
  const [previewObservationMode, setPreviewObservationMode] = useState(false);

  // Digital Lab Observation Form Fields
  const [observationForm, setObservationForm] = useState({
    experimentName: '',
    aim: '',
    algorithm: '',
    programCode: '',
    executionOutput: '',
    result: '',
    studentRemarks: ''
  });

  // Immutable Execution Evidence Snapshot
  const [executedSnapshot, setExecutedSnapshot] = useState({
    code: '',
    output: '',
    language: '',
    exitCode: null,
    executionStatus: null
  });

  const [isExecutionSuccessful, setIsExecutionSuccessful] = useState(false);

  const [studentProfile, setStudentProfile] = useState({
    name: 'Student',
    rollNumber: '',
    section: 'CSE-A',
    email: ''
  });

  // File System State
  const [fileSystem, setFileSystem] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isExplorerOpen, setIsExplorerOpen] = useState(true);

  // Pro IDE Layout Configuration: Bottom dock (VS Code standard) vs Right dock (Split view)
  const [terminalDock, setTerminalDock] = useState('bottom'); // 'bottom' | 'right'
  const [terminalHeight, setTerminalHeight] = useState(250);   // Height in px for bottom terminal
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [activeActivity, setActiveActivity] = useState('explorer'); // 'explorer' | 'search' | 'git' | 'debug' | 'antigravity' | 'extensions' | 'problem'
  
  // Professional IDE States (Themes, Minimap, Menus, Global Search, Context Menu, Local History)
  const [editorTheme, setEditorTheme] = useState('vs-dark'); // 'vs-dark' | 'antigravity-dark' | 'vs'
  const [isMinimapEnabled, setIsMinimapEnabled] = useState(false);
  const [activeMenuDropdown, setActiveMenuDropdown] = useState(null); // 'file' | 'edit' | 'selection' | 'view' | 'run' | 'terminal' | 'help' | null
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [globalSearchCaseSensitive, setGlobalSearchCaseSensitive] = useState(false);
  const [commitMessage, setCommitMessage] = useState("");
  const [workspaceCommits, setWorkspaceCommits] = useState([
    {
      id: 'init-1',
      message: 'Workspace initialized with course templates',
      timestamp: 'Initial Session',
      date: 'Today',
      filesCount: 1
    }
  ]);
  const [contextMenu, setContextMenu] = useState({
    isOpen: false,
    x: 0,
    y: 0,
    targetNode: null
  });
  const [antigravityDiffModal, setAntigravityDiffModal] = useState({
    isOpen: false,
    title: 'Google Antigravity AI Code Suggestion',
    description: 'Review the proposed changes below before applying them to your editor.',
    originalCode: '',
    proposedCode: '',
    onAccept: null
  });

  // Draggable Slot Space Occupancy States (Files, Coding Notepad & Output Slide)
  const [sidebarWidth, setSidebarWidth] = useState(220); // Files slot width in px
  const [outputWidth, setOutputWidth] = useState(420);   // Output slide slot width in px
  const [isOutputCollapsed, setIsOutputCollapsed] = useState(false);
  const [activeResizer, setActiveResizer] = useState(null); // 'sidebar' | 'output' | null
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const workspaceBodyRef = useRef(null);
  const layoutMenuRef = useRef(null);

  // Restore saved slot space occupancy widths & handle outside layout menu clicks
  useEffect(() => {
    try {
      const savedSidebar = localStorage.getItem('bvcec-codespace-sidebar-width');
      const savedOutput = localStorage.getItem('bvcec-codespace-output-width');
      const savedDock = localStorage.getItem('bvcec-codespace-terminal-dock');
      if (savedDock === 'bottom' || savedDock === 'right') setTerminalDock(savedDock);
      const savedHeight = localStorage.getItem('bvcec-codespace-terminal-height');
      if (savedHeight) {
        const th = parseInt(savedHeight, 10);
        if (!isNaN(th) && th >= 120 && th <= 600) setTerminalHeight(th);
      }
      if (savedSidebar) {
        const sw = parseInt(savedSidebar, 10);
        if (!isNaN(sw) && sw >= 140 && sw <= 500) setSidebarWidth(sw);
      }
      if (savedOutput) {
        const ow = parseInt(savedOutput, 10);
        if (!isNaN(ow) && ow >= 220 && ow <= 900) setOutputWidth(ow);
      }
    } catch (e) {}

    const handleOutsideClick = (e) => {
      if (layoutMenuRef.current && !layoutMenuRef.current.contains(e.target)) {
        setShowLayoutMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Drag-to-Resize Space Occupancy Handlers
  const startResizingSidebar = (e) => {
    e.preventDefault();
    setActiveResizer('sidebar');
  };

  const startResizingTerminalHeight = (e) => {
    e.preventDefault();
    setActiveResizer('terminal-height');
  };

  const handleStopExecution = () => {
    setIsRunning(false);
    setOutput(prev => (prev ? `${prev}\n\n[Execution halted by user]` : '[Execution halted by user]'));
    setExitCode(130);
  };

  const startResizingOutput = (e) => {
    e.preventDefault();
    setActiveResizer('output');
  };

  useEffect(() => {
    if (!activeResizer) return;

    const handleMouseMove = (e) => {
      if (!workspaceBodyRef.current) return;
      const rect = workspaceBodyRef.current.getBoundingClientRect();

      if (activeResizer === 'sidebar') {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const newWidth = Math.max(140, Math.min(480, clientX - rect.left));
        setSidebarWidth(Math.round(newWidth));
      } else if (activeResizer === 'terminal-height') {
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const newHeight = Math.max(120, Math.min(550, rect.bottom - clientY));
        setTerminalHeight(Math.round(newHeight));
      } else if (activeResizer === 'output') {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const maxOut = Math.max(260, rect.width - (isExplorerOpen ? sidebarWidth : 0) - 260);
        const newWidth = Math.max(240, Math.min(maxOut, rect.right - clientX));
        setOutputWidth(Math.round(newWidth));
        if (isOutputCollapsed) setIsOutputCollapsed(false);
      }
    };

    const handleMouseUp = () => {
      setActiveResizer(null);
      try {
        localStorage.setItem('bvcec-codespace-sidebar-width', String(sidebarWidth));
        localStorage.setItem('bvcec-codespace-output-width', String(outputWidth));
      } catch (e) {}
      setTimeout(() => {
        editorRef.current?.layout();
      }, 50);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleMouseMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [activeResizer, sidebarWidth, outputWidth, isExplorerOpen, isOutputCollapsed]);

  const applyLayoutPreset = (preset) => {
    if (preset === 'default') {
      setSidebarWidth(220);
      setOutputWidth(420);
      setIsExplorerOpen(true);
      setIsOutputCollapsed(false);
      try {
        localStorage.setItem('bvcec-codespace-sidebar-width', '220');
        localStorage.setItem('bvcec-codespace-output-width', '420');
      } catch (e) {}
    } else if (preset === 'wide_notepad') {
      setSidebarWidth(170);
      setOutputWidth(300);
      setIsExplorerOpen(true);
      setIsOutputCollapsed(false);
      try {
        localStorage.setItem('bvcec-codespace-sidebar-width', '170');
        localStorage.setItem('bvcec-codespace-output-width', '300');
      } catch (e) {}
    } else if (preset === 'wide_output') {
      setSidebarWidth(170);
      setOutputWidth(580);
      setIsExplorerOpen(true);
      setIsOutputCollapsed(false);
      try {
        localStorage.setItem('bvcec-codespace-sidebar-width', '170');
        localStorage.setItem('bvcec-codespace-output-width', '580');
      } catch (e) {}
    } else if (preset === 'focus_notepad') {
      setIsExplorerOpen(false);
      setOutputWidth(320);
      setIsOutputCollapsed(false);
      try {
        localStorage.setItem('bvcec-codespace-output-width', '320');
      } catch (e) {}
    }
    setShowLayoutMenu(false);
    setTimeout(() => {
      editorRef.current?.layout();
    }, 50);
  };

  // Editor State
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [executionTime, setExecutionTime] = useState(null);
  const [exitCode, setExitCode] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [editorFontSize, setEditorFontSize] = useState(13.5);
  const [isWordWrap, setIsWordWrap] = useState(true);
  const [isCopiedCode, setIsCopiedCode] = useState(false);
  const [isCopiedOutput, setIsCopiedOutput] = useState(false);
  const [cursorPos, setCursorPos] = useState({ ln: 1, col: 1 });
  const editorRef = useRef(null);

  // Interactive Terminal Session States (Step-by-step sequential console inputs)
  const [interactiveState, setInteractiveState] = useState({
    active: false,
    prompts: [],
    currentPromptIndex: 0,
    answers: [],
    historyLines: []
  });
  const [currentPromptInput, setCurrentPromptInput] = useState("");
  const [interactiveBanner, setInteractiveBanner] = useState("");
  const [compileErrorOutput, setCompileErrorOutput] = useState("");
  const [runtimeErrorOutput, setRuntimeErrorOutput] = useState("");
  const terminalInputRef = useRef(null);
  const inlineInputRef = useRef(null);

  // Multi-Server Code Execution System (HOD-Upgradable & Dynamic)
  const [compilerServers, setCompilerServers] = useState(COMPILER_SERVERS);
  const [dynamicLanguages, setDynamicLanguages] = useState([]);
  const [dynamicDefaultCode, setDynamicDefaultCode] = useState(DEFAULT_CODE);
  const [dynamicLangNames, setDynamicLangNames] = useState(LANGUAGE_DISPLAY_NAME);
  const [dynamicLangVersions, setDynamicLangVersions] = useState(LANGUAGE_VERSIONS);
  const [dynamicLangColors, setDynamicLangColors] = useState(LANGUAGE_COLORS);

  const [compilerEngine, setCompilerEngine] = useState("default");
  const [autoFallback, setAutoFallback] = useState(true);
  const [lastEngineUsed, setLastEngineUsed] = useState("Default Server");
  const [engineMemory, setEngineMemory] = useState(null);

  // Fetch dynamic HOD Code Space configuration on mount
  useEffect(() => {
    const fetchDynamicConfig = async () => {
      try {
        const res = await fetch('/api/codespace/config');
        const data = await res.json();
        if (data.success) {
          if (Array.isArray(data.servers) && data.servers.length > 0) {
            setCompilerServers(data.servers);
          }
          if (Array.isArray(data.languages) && data.languages.length > 0) {
            setDynamicLanguages(data.languages);
          }
          if (data.defaultCode) setDynamicDefaultCode(prev => ({ ...prev, ...data.defaultCode }));
          if (data.languageDisplayNames) setDynamicLangNames(prev => ({ ...prev, ...data.languageDisplayNames }));
          if (data.languageVersions) setDynamicLangVersions(prev => ({ ...prev, ...data.languageVersions }));
          if (data.languageColors) setDynamicLangColors(prev => ({ ...prev, ...data.languageColors }));
        }
      } catch (e) {
        console.warn("Using default compiler configuration:", e);
      }
    };
    fetchDynamicConfig();
  }, []);

  // Right Panel Console Tabs: 'output' | 'stdin' | 'diagnostics' | 'ai'
  const [rightPanelTab, setRightPanelTab] = useState("output");

  // AI Teaching Assistant & Socratic State
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [aiSidebarMessages, setAiSidebarMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your **Code Space AI Professor**.\n\nWrite your program or click **Run**, and I will analyze your logic, explain errors, and provide Socratic hints without spoiling solutions!"
    }
  ]);
  const [aiSidebarInput, setAiSidebarInput] = useState("");
  const [isAiSidebarLoading, setIsAiSidebarLoading] = useState(false);
  const [isAiActionLoading, setIsAiActionLoading] = useState(false);
  const [aiNotification, setAiNotification] = useState("");

  // Modal State for File/Folder Creation
  const [modalState, setModalState] = useState({ isOpen: false, type: null }); // type: 'file' | 'folder'
  const [modalInput, setModalInput] = useState("");

  // Folder & File Operations State (Rename & Delete with confirmation)
  const [folderActionModal, setFolderActionModal] = useState({
    isOpen: false,
    action: null, // 'RENAME' | 'DELETE'
    folderId: null,
    folderName: '',
    newName: '',
    fileCount: 0
  });

  const [fileActionModal, setFileActionModal] = useState({
    isOpen: false,
    action: null, // 'RENAME' | 'DELETE'
    fileId: null,
    fileName: '',
    newName: ''
  });

  // Auto Fix & Code Optimization Modals
  const [autoFixModal, setAutoFixModal] = useState({
    isOpen: false,
    errorDiagnosis: '',
    explanation: '',
    originalCode: '',
    fixedCode: '',
    isAnalyzing: false
  });

  const [optimizeModal, setOptimizeModal] = useState({
    isOpen: false,
    timeCurrent: '',
    timeOptimized: '',
    spaceCurrent: '',
    spaceOptimized: '',
    explanation: '',
    originalCode: '',
    optimizedCode: '',
    isAnalyzing: false
  });

  // AI Assistance Disclosure tracking
  const [aiDisclosure, setAiDisclosure] = useState(null);

  // Load Student Profile
  useEffect(() => {
    const storedName = localStorage.getItem('bvcec-user-name') || localStorage.getItem('nextgen-user-name') || 'Student';
    const storedEmail = localStorage.getItem('bvcec-user-email') || localStorage.getItem('nextgen-user-email') || '';
    const storedRoll = localStorage.getItem('bvcec-user-roll') || localStorage.getItem('nextgen-user-roll') || (storedEmail ? storedEmail.split('@')[0] : '');
    const storedSection = localStorage.getItem('bvcec-user-section') || 'CSE-A';
    setStudentProfile({
      name: storedName,
      rollNumber: storedRoll,
      section: storedSection,
      email: storedEmail || `${storedRoll}@bvcgroup.in`
    });
  }, []);

  // Fetch Available Lab Tasks
  useEffect(() => {
    const fetchTasks = async () => {
      const userId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '';
      const roll = localStorage.getItem('bvcec-user-roll') || '';
      try {
        const res = await fetch(`/api/student/tasks?studentId=${userId}&rollNumber=${roll}`);
        const data = await res.json();
        if (data.success && data.tasks) {
          setAvailableTasks(data.tasks);
        }
      } catch (err) {
        console.error("Failed to load tasks list", err);
      }
    };
    fetchTasks();
  }, []);

  // Sync with URL query param
  useEffect(() => {
    if (queryTaskId && queryTaskId !== activeTaskId) {
      setActiveTaskId(queryTaskId);
    }
  }, [queryTaskId]);

  // Load Task Details & Sync into Codespace
  useEffect(() => {
    if (!activeTaskId) {
      setActiveTask(null);
      setActiveObservation(null);
      setIsExecutionSuccessful(false);
      return;
    }

    const loadTaskDetails = async () => {
      setIsTaskLoading(true);
      const userId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '';
      const roll = localStorage.getItem('bvcec-user-roll') || '';

      try {
        const res = await fetch(`/api/student/observation?taskId=${activeTaskId}&studentId=${userId}&rollNumber=${roll}`);
        const data = await res.json();
        if (data.success && data.task) {
          const t = data.task;
          setActiveTask(t);
          setActiveObservation(data.observation || null);

          // If student already saved/submitted this task, restore their saved work!
          if (data.observation) {
            setObservationForm({
              experimentName: data.observation.experimentName || t.title || '',
              aim: data.observation.aim || '',
              algorithm: data.observation.algorithm || '',
              programCode: data.observation.programCode || '',
              executionOutput: data.observation.executionOutput || '',
              result: data.observation.result || '',
              studentRemarks: data.observation.studentRemarks || ''
            });

            setExecutedSnapshot({
              code: data.observation.executedCodeSnapshot || data.observation.programCode || '',
              output: data.observation.executedOutputSnapshot || data.observation.executionOutput || '',
              language: data.observation.executedLanguage || t.language || 'java',
              exitCode: 0,
              executionStatus: data.observation.executionStatus || 'SUCCESS'
            });

            if (data.observation.executionOutput) {
              setOutput(data.observation.executionOutput);
              setIsExecutionSuccessful(true);
            }
          } else {
            // New uncompleted task: initialize blank
            setObservationForm({
              experimentName: t.title || '',
              aim: '',
              algorithm: '',
              programCode: '',
              executionOutput: '',
              result: '',
              studentRemarks: ''
            });
            setOutput('');
            setIsExecutionSuccessful(false);
          }

          // Normalize task language
          const rawLang = (t.language || 'java').toLowerCase();
          const normalizedLang = rawLang === 'c++' ? 'cpp' : (rawLang === 'c' ? 'c' : (rawLang === 'python' ? 'python' : (rawLang === 'javascript' ? 'javascript' : rawLang)));

          const extMap = {
            python: 'py',
            javascript: 'js',
            typescript: 'ts',
            java: 'java',
            cpp: 'cpp',
            c: 'c',
            go: 'go',
            rust: 'rs'
          };
          const ext = extMap[normalizedLang] || 'txt';
          const safeTitle = t.title ? t.title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase() : 'lab';
          const fileName = `exp_${t.experimentNumber || '01'}_${safeTitle}.${ext}`;

          // Code to use: restore saved code if exists, or task starterCode, or language template
          const templateCode = dynamicDefaultCode[normalizedLang] || DEFAULT_CODE[normalizedLang] || '';
          const codeToUse = data.observation?.programCode || t.starterCode || templateCode;

          // Inject task file into fileSystem
          const fileId = `task-file-${t.id}`;
          setFileSystem(prev => {
            const existing = getFileById(prev, fileId);
            if (existing) {
              const resolvedCode = data.observation?.programCode || (existing.code && existing.code.trim().length > 0 ? existing.code : codeToUse);
              return updateFileCode(prev, fileId, resolvedCode);
            }
            const newTaskFile = {
              id: fileId,
              name: fileName,
              type: 'file',
              language: normalizedLang,
              code: codeToUse,
              lastOutput: data.observation?.executionOutput || '',
              lastStdin: ''
            };
            if (prev.length > 0 && prev[0].type === 'folder') {
              const updated = [...prev];
              updated[0].children = [newTaskFile, ...(updated[0].children || [])];
              return updated;
            }
            return [newTaskFile, ...prev];
          });

          setActiveFileId(fileId);
        }
      } catch (err) {
        console.error("Failed to load task details in Codespace", err);
      } finally {
        setIsTaskLoading(false);
      }
    };

    loadTaskDetails();
  }, [activeTaskId]);

  // Handle Saving Task Draft
  const handleSaveDraft = async () => {
    if (!activeTask) return;
    setIsSubmittingObservation(true);
    setObservationSuccess(null);

    const userId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '';
    const roll = localStorage.getItem('bvcec-user-roll') || '';
    const email = localStorage.getItem('bvcec-user-email') || '';
    const activeCode = activeFile ? activeFile.code : (observationForm.programCode || '');
    const currentOutput = output || activeFile?.lastOutput || (observationForm.executionOutput || '');

    try {
      const res = await fetch('/api/student/observation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: activeTask.id,
          studentId: userId,
          rollNumber: roll,
          email: email,
          aim: observationForm.aim || '',
          algorithm: observationForm.algorithm || '',
          programCode: activeCode,
          executionOutput: currentOutput,
          result: observationForm.result || '',
          studentRemarks: observationForm.studentRemarks || '',
          executedCodeSnapshot: executedSnapshot.code || activeCode,
          executedOutputSnapshot: executedSnapshot.output || currentOutput,
          executedLanguage: activeFile?.language || activeTask.language,
          isDraft: true
        })
      });

      const data = await res.json();
      if (data.success) {
        setActiveObservation(data.observation);
        setObservationSuccess("💾 Draft saved! Your code, algorithm, and observation progress are safely preserved.");
      } else {
        alert(data.error || "Failed to save draft.");
      }
    } catch {
      alert("Network error saving draft.");
    } finally {
      setIsSubmittingObservation(false);
    }
  };

  // Open Observation Modal with Execution Verification Guard
  const handleOpenObservationModal = () => {
    if (!activeTask) return;

    // If an observation was already submitted or evaluated, student can view anytime
    if (activeObservation && (activeObservation.status === 'APPROVED' || activeObservation.status === 'SUBMITTED_FOR_EVALUATION' || activeObservation.status === 'CORRECTION_REQUIRED')) {
      setIsObservationModalOpen(true);
      return;
    }

    // Strict execution validation: must execute successfully with non-empty output
    if (!isExecutionSuccessful || !output || output.trim().length === 0 || output.includes('❌') || output.includes('Error:') || output.includes('Exception')) {
      alert("⚠️ Execution Required:\n\nPlease compile and run your program successfully (Exit Code 0 with actual output) in Code Space before proceeding to the Digital Observation Form.");
      return;
    }

    // Auto-sync current code & output into observation form
    setObservationForm(prev => ({
      ...prev,
      programCode: activeFile?.code || prev.programCode,
      executionOutput: output || prev.executionOutput
    }));

    setIsObservationModalOpen(true);
  };

  // Handle Observation Submission to Assigned Faculty
  const handleSubmitObservation = async (e) => {
    if (e) e.preventDefault();
    if (!activeTask) return;

    const currentCode = observationForm.programCode || activeFile?.code || '';
    const currentOut = observationForm.executionOutput || output || '';

    if (!currentCode || !currentCode.trim()) {
      alert("Please ensure your program source code is present before submitting.");
      return;
    }

    if (!currentOut || !currentOut.trim() || currentOut.includes('⚠️ Click Run') || currentOut.includes('❌')) {
      alert("A verified successful compiler execution output is required before submitting to your faculty.");
      return;
    }

    if (!observationForm.aim || !observationForm.aim.trim()) {
      alert("Please enter the Aim of the experiment manually before submitting.");
      return;
    }

    if (!observationForm.algorithm || !observationForm.algorithm.trim()) {
      alert("Please enter the Algorithm / step-by-step logic manually before submitting.");
      return;
    }

    if (!observationForm.result || !observationForm.result.trim()) {
      alert("Please enter the Result & Conclusion manually before submitting.");
      return;
    }

    setIsSubmittingObservation(true);
    setObservationSuccess(null);

    const userId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '';
    const roll = localStorage.getItem('bvcec-user-roll') || '';

    try {
      const res = await fetch('/api/student/observation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: activeTask.id,
          studentId: userId,
          rollNumber: roll,
          email: localStorage.getItem('bvcec-user-email') || '',
          aim: observationForm.aim,
          algorithm: observationForm.algorithm,
          programCode: currentCode,
          executionOutput: currentOut,
          result: observationForm.result,
          studentRemarks: observationForm.studentRemarks,
          executedCodeSnapshot: executedSnapshot.code || activeFile?.code || currentCode,
          executedOutputSnapshot: executedSnapshot.output || output || currentOut,
          executedLanguage: activeFile?.language || activeTask.language,
          executionStatus: 'SUCCESS',
          exitCode: 0,
          isDraft: false,
          aiAssistanceDisclosure: aiDisclosure
        })
      });

      const data = await res.json();
      if (data.success) {
        setActiveObservation(data.observation);
        const aiScore = data.aiEvaluation?.totalMarks ?? data.observation?.aiRecommendedMarks;
        setObservationSuccess(`🎉 Observation submitted! Provisional AI Score: ${aiScore}/10. Forwarded to ${activeTask.faculty?.fullName || 'faculty'} for final review.`);
      } else {
        alert(data.error || "Failed to submit observation.");
      }
    } catch {
      alert("Network error submitting observation to faculty.");
    } finally {
      setIsSubmittingObservation(false);
    }
  };

  // Refs for iframe and shortcuts
  const oneCompilerRef = useRef(null);
  const runCodeRef = useRef(null);
  const saveRef = useRef(null);

  // Load from Database on mount
  useEffect(() => {
    const fetchWorkspace = async () => {
      const userId = localStorage.getItem('nextgen-user-id');
      if (!userId) {
        initializeDefault();
        setIsLoaded(true);
        return;
      }

      try {
        const res = await fetch(`/api/workspace?userId=${userId}`);
        const data = await res.json();
        if (res.ok && data.success && data.workspaceData) {
          const parsed = JSON.parse(data.workspaceData);
          const isBoilerplateCode = (str) => {
            if (!str || !str.trim()) return false;
            const lower = str.toLowerCase();
            return (
              lower.includes('personal codespace for') ||
              lower.includes('welcome to your personal codespace') ||
              lower.includes('hello bvc syntax hub') ||
              lower.includes('executing step') ||
              lower.includes('codex environment initialized') ||
              lower.includes('bvcec cse lab environment ready') ||
              lower.includes('bvcec lab environment ready') ||
              lower.includes('hello nextgen labs') ||
              lower.includes('hello from bvcec') ||
              lower.includes('hello adsc students') ||
              lower.includes('faculty workspace:') ||
              lower.includes('problem: write your solution below') ||
              lower.includes('solution - bvcec code space')
            );
          };
          const sanitizeBoilerplate = (nodes) => {
            return (nodes || []).map(node => {
              if (node.type === 'file' && node.code && isBoilerplateCode(node.code)) {
                return { ...node, code: '' };
              }
              if (node.children) {
                return { ...node, children: sanitizeBoilerplate(node.children) };
              }
              return node;
            });
          };
          const cleanedFS = sanitizeBoilerplate(parsed.fileSystem || []);
          setFileSystem(cleanedFS);
          setActiveFileId(parsed.activeFileId || null);
        } else {
          initializeDefault();
        }
      } catch (err) {
        console.error("Failed to fetch workspace", err);
        initializeDefault();
      } finally {
        setIsLoaded(true);
      }
    };
    fetchWorkspace();
  }, []);

  const initializeDefault = () => {
    setFileSystem([
      {
        id: "folder-1",
        name: "ADSC",
        type: "folder",
        isOpen: true,
        children: []
      }
    ]);
    setActiveFileId(null);
  };

  // Auto-save workspace
  useEffect(() => {
    if (!isLoaded) return;
    
    const timeoutId = setTimeout(() => {
      const userId = localStorage.getItem('nextgen-user-id');
      if (userId) {
        let currentFS = fileSystem;
        if (activeFileId) {
          currentFS = currentFS.map(node => updateNodeExtras(node, activeFileId, stdin, output));
        }
        
        fetch('/api/workspace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            workspaceData: { fileSystem: currentFS, activeFileId }
          })
        }).catch(err => console.error("Auto-save failed", err));
      }
    }, 1500);

    return () => clearTimeout(timeoutId);
  }, [fileSystem, activeFileId, stdin, output, isLoaded]);

  const handleSave = async () => {
    setIsSaving(true);
    let currentFS = fileSystem;
    if (activeFileId) {
      currentFS = currentFS.map(node => updateNodeExtras(node, activeFileId, stdin, output));
      setFileSystem(currentFS);
    }
    
    const userId = localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id');
    const roll = localStorage.getItem('bvcec-user-roll') || '';
    const email = localStorage.getItem('bvcec-user-email') || '';

    if (userId) {
      try {
        await fetch('/api/workspace', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            workspaceData: { fileSystem: currentFS, activeFileId }
          })
        });
      } catch (e) {
        console.error("Failed to save workspace to database", e);
      }
    }

    if (activeTask) {
      try {
        const activeCode = activeFile ? activeFile.code : '';
        const currentOutput = output || activeFile?.lastOutput || '';
        await fetch('/api/student/observation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskId: activeTask.id,
            studentId: userId,
            rollNumber: roll,
            email: email,
            aim: observationForm.aim || '',
            algorithm: observationForm.algorithm || '',
            programCode: activeCode,
            executionOutput: currentOutput,
            result: observationForm.result || '',
            studentRemarks: observationForm.studentRemarks || '',
            executedCodeSnapshot: executedSnapshot.code || activeCode,
            executedOutputSnapshot: executedSnapshot.output || currentOutput,
            isDraft: true
          })
        });
      } catch (e) {
        console.error("Failed to auto-save task draft", e);
      }
    }
    
    setTimeout(() => setIsSaving(false), 500);
  };

  saveRef.current = handleSave;

  const updateNodeExtras = (node, id, newStdin, newOutput) => {
    if (node.id === id) {
      return { ...node, lastStdin: newStdin, lastOutput: newOutput };
    }
    if (node.children) {
      return { ...node, children: node.children.map(child => updateNodeExtras(child, id, newStdin, newOutput)) };
    }
    return node;
  };

  const getFileById = (nodes, id) => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = getFileById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const getAllFiles = (nodes) => {
    let files = [];
    if (!nodes || !Array.isArray(nodes)) return files;
    for (const node of nodes) {
      if (node.type === 'file') {
        files.push(node);
      }
      if (node.children) {
        files = files.concat(getAllFiles(node.children));
      }
    }
    return files;
  };

  const activeFile = getFileById(fileSystem, activeFileId);
  const openFilesList = getAllFiles(fileSystem);

  const codeAnalysis = analyzeCode(
    activeFile ? activeFile.code : "", 
    activeFile ? LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language : "Python",
    null,
    output && (output.includes("❌") || output.includes("Error") || output.includes("STDERR")) ? { error: true } : (output ? { success: true } : null)
  );

  const handleFormatCode = () => {
    if (editorRef.current) {
      try {
        editorRef.current.getAction('editor.action.formatDocument')?.run();
        setAiNotification("✨ Code formatted cleanly!");
        setTimeout(() => setAiNotification(""), 2500);
      } catch (e) {
        console.log("Format error", e);
      }
    }
  };

  const handleCopyCode = () => {
    if (activeFile?.code) {
      navigator.clipboard.writeText(activeFile.code);
      setIsCopiedCode(true);
      setTimeout(() => setIsCopiedCode(false), 2000);
    }
  };

  const handleCopyOutput = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      setIsCopiedOutput(true);
      setTimeout(() => setIsCopiedOutput(false), 2000);
    }
  };

  
  const handleResetToTemplate = () => {
    if (!activeFile) return;
    const defaultTemplate = dynamicDefaultCode[activeFile.language] || DEFAULT_CODE[activeFile.language] || "";
    if (window.confirm(`Reset "${activeFile.name}" to standard default ${activeFile.language.toUpperCase()} template?`)) {
      setFileSystem(prev => updateFileCode(prev, activeFile.id, defaultTemplate));
      setAiNotification(`🔄 Reset "${activeFile.name}" to default template.`);
      setTimeout(() => setAiNotification(""), 2500);
    }
  };

  const handleResetCode = () => {
    if (!activeFile) return;
    if (window.confirm(`Clear code in "${activeFile.name}" to start fresh with an empty file?`)) {
      setFileSystem(prev => updateFileCode(prev, activeFile.id, ""));
      setAiNotification("🔄 Cleared code in editor.");
      setTimeout(() => setAiNotification(""), 2500);
    }
  };

  const handleAskAiSidebar = async (customQuestion = null) => {
    const q = customQuestion || aiSidebarInput.trim();
    if (!q || isAiSidebarLoading) return;

    const userMsg = { sender: "user", text: q };
    setAiSidebarMessages(prev => [...prev, userMsg]);
    if (!customQuestion) setAiSidebarInput("");
    setIsAiSidebarLoading(true);

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: activeFile ? activeFile.code : "",
          language: activeFile ? LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language : "Python",
          problemTitle: activeFile ? activeFile.name : "Codespace Project",
          problemDescription: `Student is coding in Codespace on file ${activeFile?.name || 'main'}.`,
          errorLogs: output && (output.includes("❌") || output.includes("Error") || output.includes("STDERR")) ? output : "",
          studentDoubt: q,
          socraticMode: true
        })
      });

      if (!res.ok) throw new Error("AI Assistant error");
      const data = await res.json();
      setAiSidebarMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text: data.reply || "I analyzed your code. Let's look closer at your logic flow.",
          generatedCode: data.generatedCode || extractCodeSnippet(data.reply)
        }
      ]);
    } catch {
      setAiSidebarMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text: "⚠️ **Professor Note:** Could not reach the server. Make sure your syntax is correct and try again!"
        }
      ]);
    } finally {
      setIsAiSidebarLoading(false);
    }
  };

  const extractCodeSnippet = (text) => {
    if (!text) return null;
    const match = text.match(/```(?:[a-zA-Z0-9_\-+]*\n)?([\s\S]*?)```/);
    return match ? match[1].trim() : null;
  };

  const applyCodeToEditor = (newCode, notificationText = "✨ Code written to Code Pad!") => {
    if (!activeFileId || !newCode) return;
    setFileSystem(prev => updateFileCode(prev, activeFileId, newCode));
    setAiNotification(notificationText);
    setTimeout(() => {
      setAiNotification("");
    }, 4000);
  };

  const handleAiCodePadAction = async (actionType, customInstruction = "") => {
    if (!activeFile || isAiActionLoading) return;
    setIsAiActionLoading(true);
    setAiNotification("🤖 AI is analyzing and writing code...");

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: activeFile.code,
          language: LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language,
          problemTitle: activeFile.name,
          problemDescription: `Working on ${activeFile.name}`,
          errorLogs: output && (output.includes("❌") || output.includes("Error") || output.includes("STDERR")) ? output : "",
          studentDoubt: customInstruction || (
            actionType === "fix_code" ? "Fix any syntax or runtime errors and return runnable corrected code." :
            actionType === "optimize_code" ? "Optimize the code for best time and space complexity." :
            actionType === "add_comments" ? "Add clean educational comments to explain each step." :
            customInstruction
          ),
          action: actionType,
          socraticMode: false
        })
      });

      if (!res.ok) throw new Error("AI request failed");
      const data = await res.json();
      
      const newCode = data.generatedCode || extractCodeSnippet(data.reply);
      
      if (newCode) {
        applyCodeToEditor(newCode, 
          actionType === "fix_code" ? "✨ Fixed code applied to Code Pad!" :
          actionType === "optimize_code" ? "⚡ Optimized code applied to Code Pad!" :
          actionType === "add_comments" ? "📝 Educational comments added to Code Pad!" :
          "✨ AI updated Code Pad!"
        );
      } else {
        setAiNotification("ℹ️ AI provided advice. Check AI Professor panel.");
        setRightPanelTab("ai");
        setAiSidebarMessages(prev => [
          ...prev,
          { sender: "ai", text: data.reply || "Here is what I suggest for your code." }
        ]);
      }
    } catch {
      setAiNotification("⚠️ Failed to generate code. Please try again.");
      setTimeout(() => setAiNotification(""), 3500);
    } finally {
      setIsAiActionLoading(false);
    }
  };

  const updateFileCode = (nodes, id, newCode) => {
    return nodes.map(node => {
      if (node.id === id) {
        return { ...node, code: newCode };
      }
      if (node.children) {
        return { ...node, children: updateFileCode(node.children, id, newCode) };
      }
      return node;
    });
  };

  useEffect(() => {
    if (activeFile) {
      setStdin(activeFile.lastStdin || "");
      setOutput(activeFile.lastOutput || "");
      setExecutionTime(null);
      setExitCode(null);
    } else {
      setStdin("");
      setOutput("");
      setExecutionTime(null);
      setExitCode(null);
    }
  }, [activeFileId, activeFile?.lastStdin, activeFile?.lastOutput]);

  const handleEditorChange = (value) => {
    if (activeFileId) {
      setFileSystem(updateFileCode(fileSystem, activeFileId, value || ""));
    }
  };

  const EXTENSION_BY_LANG = {
    python: 'py',
    javascript: 'js',
    typescript: 'ts',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    go: 'go',
    rust: 'rs'
  };

  const isStarterOrEmptyCode = (code) => {
    if (!code || !code.trim()) return true;
    const trimmed = code.trim().replace(/\r\n/g, '\n');
    for (const val of Object.values({ ...DEFAULT_CODE, ...dynamicDefaultCode })) {
      if (val.trim().replace(/\r\n/g, '\n') === trimmed) return true;
    }
    return false;
  };

  const isBoilerplate = (str) => {
    if (!str || !str.trim()) return true;
    const lower = str.toLowerCase();
    return (
      lower.includes('personal codespace for') ||
      lower.includes('welcome to your personal codespace') ||
      lower.includes('hello bvc syntax hub') ||
      lower.includes('executing step') ||
      lower.includes('codex environment initialized') ||
      lower.includes('bvcec cse lab environment ready') ||
      lower.includes('bvcec lab environment ready') ||
      lower.includes('hello nextgen labs') ||
      lower.includes('hello from bvcec') ||
      lower.includes('hello adsc students') ||
      lower.includes('faculty workspace:') ||
      lower.includes('problem: write your solution below') ||
      lower.includes('solution - bvcec code space')
    );
  };

  const updateFileLanguage = (nodes, id, newLang) => {
    return nodes.map(node => {
      if (node.id === id) {
        const ext = EXTENSION_BY_LANG[newLang] || 'py';
        let newName = node.name || `main.${ext}`;
        if (newName.includes('.')) {
          const base = newName.substring(0, newName.lastIndexOf('.'));
          newName = `${base === 'main' && newLang === 'java' ? 'Main' : base}.${ext}`;
        } else {
          newName = `${newName}.${ext}`;
        }

        const cleanCode = isBoilerplate(node.code) ? "" : (node.code ?? "");

        return { 
          ...node, 
          language: newLang,
          name: newName,
          code: cleanCode
        };
      }
      if (node.children) {
        return { ...node, children: updateFileLanguage(node.children, id, newLang) };
      }
      return node;
    });
  };

  const handleLanguageDropdownChange = (e) => {
    if (activeFileId) {
      setFileSystem(updateFileLanguage(fileSystem, activeFileId, e.target.value));
    }
  };

  const toggleFolder = (nodes, id) => {
    return nodes.map(node => {
      if (node.id === id) {
        return { ...node, isOpen: !node.isOpen };
      }
      if (node.children) {
        return { ...node, children: toggleFolder(node.children, id) };
      }
      return node;
    });
  };

  const handleCreateFolder = () => {
    setModalState({ isOpen: true, type: 'folder' });
    setModalInput("");
  };

  const findParentFolder = (nodes, targetId, currentParent = null) => {
    for (const node of nodes) {
      if (node.id === targetId) return currentParent;
      if (node.children) {
        const found = findParentFolder(node.children, targetId, node);
        if (found) return found;
      }
    }
    return null;
  };

  const handleCreateFile = () => {
    setModalState({ isOpen: true, type: 'file' });
    setModalInput("");
  };

  const handleModalSubmit = (e) => {
    e.preventDefault();
    const name = modalInput.trim();
    if (!name) {
      setModalState({ isOpen: false, type: null });
      return;
    }

    if (modalState.type === 'folder') {
      const newFolder = {
        id: `folder-${Date.now()}`,
        name: name,
        type: "folder",
        isOpen: true,
        children: []
      };
      
      let updatedFS = [...fileSystem];
      let targetFolder = null;

      if (selectedFolderId) {
        targetFolder = getFileById(updatedFS, selectedFolderId);
      } else if (activeFileId) {
        targetFolder = findParentFolder(updatedFS, activeFileId);
      }

      if (targetFolder && targetFolder.type === "folder") {
        targetFolder.children.push(newFolder);
        targetFolder.isOpen = true;
      } else {
        updatedFS.push(newFolder);
      }

      setFileSystem(updatedFS);
      setSelectedFolderId(newFolder.id);
    } else if (modalState.type === 'file') {
      const lang = getLanguageFromFilename(name);
      const newFile = {
        id: `file-${Date.now()}`,
        name: name,
        type: "file",
        language: lang,
        code: "", // Empty tab as requested - no default boilerplate
        lastOutput: "",
        lastStdin: ""
      };

      let updatedFS = [...fileSystem];
      let targetFolder = null;
      
      if (selectedFolderId) {
        targetFolder = getFileById(updatedFS, selectedFolderId);
      } else if (activeFileId) {
        targetFolder = findParentFolder(updatedFS, activeFileId);
      }

      if (targetFolder && targetFolder.type === "folder") {
        targetFolder.children.push(newFile);
        targetFolder.isOpen = true;
      } else {
        updatedFS.push(newFile);
      }
      
      setFileSystem(updatedFS);
      setActiveFileId(newFile.id);
    }

    setModalState({ isOpen: false, type: null });
  };

  // Folder Management Helpers (Rename & Delete with confirmation & file preservation)
  const countFolderFiles = (folderNode) => {
    if (!folderNode || !folderNode.children) return 0;
    let count = 0;
    for (const child of folderNode.children) {
      if (child.type === 'file') count++;
      else if (child.type === 'folder') count += countFolderFiles(child);
    }
    return count;
  };

  const handleOpenRenameFolder = (folderNode, e) => {
    e.stopPropagation();
    setFolderActionModal({
      isOpen: true,
      action: 'RENAME',
      folderId: folderNode.id,
      folderName: folderNode.name,
      newName: folderNode.name,
      fileCount: countFolderFiles(folderNode)
    });
  };

  const handleOpenDeleteFolder = (folderNode, e) => {
    e.stopPropagation();
    setFolderActionModal({
      isOpen: true,
      action: 'DELETE',
      folderId: folderNode.id,
      folderName: folderNode.name,
      newName: '',
      fileCount: countFolderFiles(folderNode)
    });
  };

  const renameFolderInTree = (nodes, targetId, newName) => {
    return nodes.map(node => {
      if (node.id === targetId && node.type === 'folder') {
        return { ...node, name: newName };
      }
      if (node.children) {
        return { ...node, children: renameFolderInTree(node.children, targetId, newName) };
      }
      return node;
    });
  };

  const deleteFolderInTree = (nodes, targetId) => {
    return nodes
      .filter(node => node.id !== targetId)
      .map(node => {
        if (node.children) {
          return { ...node, children: deleteFolderInTree(node.children, targetId) };
        }
        return node;
      });
  };

  const handleFolderActionConfirm = () => {
    if (folderActionModal.action === 'RENAME') {
      const cleanName = folderActionModal.newName.trim();
      if (!cleanName) return;
      const updatedFS = renameFolderInTree(fileSystem, folderActionModal.folderId, cleanName);
      setFileSystem(updatedFS);
      setFolderActionModal({ isOpen: false, action: null, folderId: null, folderName: '', newName: '', fileCount: 0 });
    } else if (folderActionModal.action === 'DELETE') {
      const targetId = folderActionModal.folderId;
      const updatedFS = deleteFolderInTree(fileSystem, targetId);
      if (selectedFolderId === targetId) {
        setSelectedFolderId(null);
      }
      const stillActive = getFileById(updatedFS, activeFileId);
      if (!stillActive) {
        const allFiles = getAllFiles(updatedFS);
        setActiveFileId(allFiles.length > 0 ? allFiles[0].id : null);
      }
      setFileSystem(updatedFS);
      setFolderActionModal({ isOpen: false, action: null, folderId: null, folderName: '', newName: '', fileCount: 0 });
    }
  };

  // File Management Helpers (Rename & Delete Permanently with confirmation)
  const handleOpenRenameFile = (fileNode, e) => {
    e.stopPropagation();
    setFileActionModal({
      isOpen: true,
      action: 'RENAME',
      fileId: fileNode.id,
      fileName: fileNode.name,
      newName: fileNode.name
    });
  };

  const handleOpenDeleteFile = (fileNode, e) => {
    e.stopPropagation();
    setFileActionModal({
      isOpen: true,
      action: 'DELETE',
      fileId: fileNode.id,
      fileName: fileNode.name,
      newName: ''
    });
  };

  const renameFileInTree = (nodes, targetId, newName) => {
    return nodes.map(node => {
      if (node.id === targetId && node.type === 'file') {
        const lang = getLanguageFromFilename(newName);
        return { ...node, name: newName, language: lang };
      }
      if (node.children) {
        return { ...node, children: renameFileInTree(node.children, targetId, newName) };
      }
      return node;
    });
  };

  const deleteFileInTree = (nodes, targetId) => {
    return nodes
      .filter(node => node.id !== targetId)
      .map(node => {
        if (node.children) {
          return { ...node, children: deleteFileInTree(node.children, targetId) };
        }
        return node;
      });
  };

  const handleFileActionConfirm = () => {
    if (fileActionModal.action === 'RENAME') {
      const cleanName = fileActionModal.newName.trim();
      if (!cleanName) return;
      const updatedFS = renameFileInTree(fileSystem, fileActionModal.fileId, cleanName);
      setFileSystem(updatedFS);
      setFileActionModal({ isOpen: false, action: null, fileId: null, fileName: '', newName: '' });
      setAiNotification(`Renamed to "${cleanName}"`);
      setTimeout(() => setAiNotification(""), 2000);
    } else if (fileActionModal.action === 'DELETE') {
      const targetId = fileActionModal.fileId;
      const updatedFS = deleteFileInTree(fileSystem, targetId);
      if (activeFileId === targetId) {
        const allFiles = getAllFiles(updatedFS);
        setActiveFileId(allFiles.length > 0 ? allFiles[0].id : null);
      }
      setFileSystem(updatedFS);
      setFileActionModal({ isOpen: false, action: null, fileId: null, fileName: '', newName: '' });
      setAiNotification("File permanently deleted");
      setTimeout(() => setAiNotification(""), 2000);
    }
  };

  // Auto Fix & Code Optimization Modal Handlers
  const handleOpenAutoFix = async () => {
    if (!activeFile) return;
    const currentCode = activeFile.code;
    const currentError = output && (output.includes('❌') || output.includes('Error') || output.includes('Exception') || output.includes('STDERR')) ? output : '';
    setAutoFixModal({
      isOpen: true,
      errorDiagnosis: currentError ? 'Compiler / Runtime Diagnostics Detected' : 'Code Pattern Analysis',
      explanation: 'Analyzing code structure, syntax rules, and error patterns...',
      originalCode: currentCode,
      fixedCode: '',
      isAnalyzing: true
    });

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: currentCode,
          language: LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language,
          problemTitle: activeFile.name,
          problemDescription: `Working on ${activeFile.name}`,
          errorLogs: currentError,
          studentDoubt: 'Diagnose all syntax or execution bugs, explain the root cause clearly, and provide the complete fixed runnable code.',
          action: 'fix_code',
          socraticMode: false
        })
      });
      const data = await res.json();
      const extractedCode = data.generatedCode || extractCodeSnippet(data.reply);
      const diagnosisMatch = data.reply?.match(/(?:Cause|Reason|Diagnosis|Issue|Error)[:\s]+([\s\S]*?)(?=(?:Fix|Solution|Code|```|$))/i);
      const diagText = diagnosisMatch ? diagnosisMatch[1].replace(/[*#]/g, '').trim() : (currentError || 'Resolved syntax inconsistencies and execution boundaries.');

      setAutoFixModal(prev => ({
        ...prev,
        errorDiagnosis: diagText.slice(0, 300),
        explanation: (data.reply?.replace(/```[\s\S]*?```/g, '') || 'Fixed syntax and runtime issues.').slice(0, 500).trim(),
        fixedCode: extractedCode || currentCode,
        isAnalyzing: false
      }));
    } catch {
      setAutoFixModal(prev => ({
        ...prev,
        errorDiagnosis: 'Automated analysis completed with fallback heuristics.',
        explanation: 'Review the proposed code adjustments below.',
        fixedCode: currentCode,
        isAnalyzing: false
      }));
    }
  };

  const handleApplyAutoFix = () => {
    if (!autoFixModal.fixedCode || !activeFile) return;
    applyCodeToEditor(autoFixModal.fixedCode, '✨ Auto-Fix applied to Code Pad!');
    const disclosure = {
      used: true,
      feature: 'AUTO FIX',
      issue: autoFixModal.errorDiagnosis || 'Compilation/Runtime error',
      suggestion: autoFixModal.explanation || 'Applied AI automated code correction',
      timestamp: new Date().toISOString()
    };
    setAiDisclosure(disclosure);
    setAutoFixModal({ isOpen: false, errorDiagnosis: '', explanation: '', originalCode: '', fixedCode: '', isAnalyzing: false });
  };

  const handleOpenOptimize = async () => {
    if (!activeFile) return;
    const currentCode = activeFile.code;
    setOptimizeModal({
      isOpen: true,
      timeCurrent: 'O(N²) Quadratic',
      timeOptimized: 'O(N log N) / O(N)',
      spaceCurrent: 'O(1) Auxiliary',
      spaceOptimized: 'O(N) Hash Table',
      explanation: 'Analyzing algorithmic time/space complexity...',
      originalCode: currentCode,
      optimizedCode: '',
      isAnalyzing: true
    });

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: currentCode,
          language: LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language,
          problemTitle: activeFile.name,
          problemDescription: `Working on ${activeFile.name}`,
          studentDoubt: 'Refactor this code for optimal Time and Space complexity. Provide Big-O complexity comparison and the fully optimized code.',
          action: 'optimize_code',
          socraticMode: false
        })
      });
      const data = await res.json();
      const extractedCode = data.generatedCode || extractCodeSnippet(data.reply);
      const timeMatch = data.reply?.match(/Time\s*Complexity\s*[:=\s]*([^\n,]+)/i);
      const spaceMatch = data.reply?.match(/Space\s*Complexity\s*[:=\s]*([^\n,]+)/i);

      setOptimizeModal(prev => ({
        ...prev,
        timeCurrent: 'O(N²) Baseline',
        timeOptimized: timeMatch ? timeMatch[1].trim() : 'O(N log N) Optimal',
        spaceCurrent: 'O(1) Auxiliary',
        spaceOptimized: spaceMatch ? spaceMatch[1].trim() : 'O(N) Hash Table',
        explanation: (data.reply?.replace(/```[\s\S]*?```/g, '') || 'Algorithmic optimization reduces iterations and lookup overhead.').slice(0, 500).trim(),
        optimizedCode: extractedCode || currentCode,
        isAnalyzing: false
      }));
    } catch {
      setOptimizeModal(prev => ({ ...prev, isAnalyzing: false, optimizedCode: currentCode }));
    }
  };

  const handleApplyOptimize = () => {
    if (!optimizeModal.optimizedCode || !activeFile) return;
    applyCodeToEditor(optimizeModal.optimizedCode, '⚡ Optimized code applied to Code Pad!');
    const disclosure = {
      used: true,
      feature: 'OPTIMIZE CODE',
      issue: `Algorithmic Performance Refactor (${optimizeModal.timeCurrent} ➔ ${optimizeModal.timeOptimized})`,
      suggestion: optimizeModal.explanation || 'Refactored approach for optimal asymptotic complexity',
      timestamp: new Date().toISOString()
    };
    setAiDisclosure(disclosure);
    setOptimizeModal({ isOpen: false, timeCurrent: '', timeOptimized: '', spaceCurrent: '', spaceOptimized: '', explanation: '', originalCode: '', optimizedCode: '', isAnalyzing: false });
  };

  const handleCreateDefaultAdscFolder = () => {
    const existing = fileSystem.find(n => n.type === 'folder' && n.name.toUpperCase() === 'ADSC');
    if (existing) {
      setSelectedFolderId(existing.id);
      setFileSystem(prev => prev.map(n => n.id === existing.id ? { ...n, isOpen: true } : n));
      return;
    }
    const newAdscFolder = {
      id: `folder-adsc-${Date.now()}`,
      name: 'ADSC',
      type: 'folder',
      isOpen: true,
      children: []
    };
    const updated = [...fileSystem, newAdscFolder];
    setFileSystem(updated);
    setSelectedFolderId(newAdscFolder.id);
  };

  // Multi-Server Code Execution Mechanism with Validation, Interactive Stepping and Auto-Observation Trigger
  const handleRunCode = async (explicitStdin = null, promptPrefix = null) => {
    if (!activeFile || isRunning) return;

    // Strict type check: ignore DOM/React Event objects passed when onClick={handleRunCode}
    const cleanExplicitStdin = (typeof explicitStdin === 'string') ? explicitStdin : null;
    const cleanPromptPrefix = (Array.isArray(promptPrefix) || typeof promptPrefix === 'string') ? promptPrefix : null;
    const effectiveStdin = cleanExplicitStdin !== null ? cleanExplicitStdin : (typeof stdin === 'string' ? stdin : '');
    if (terminalDock === 'bottom' && !isTerminalOpen) setIsTerminalOpen(true);
    if (terminalDock === 'right' && isOutputCollapsed) setIsOutputCollapsed(false);

    const fileLang = activeFile.language || getLanguageFromFilename(activeFile.name) || 'java';
    let codeToExecute = activeFile.code;

    if (!codeToExecute || !codeToExecute.trim()) {
      setRightPanelTab("output");
      setOutput("⚠️ Cannot execute empty file. Please type your code in the editor before clicking Run.");
      setExitCode(1);
      setIsExecutionSuccessful(false);
      return;
    }

    // Step-by-Step Interactive Terminal Prompt Trigger:
    // If explicitStdin is not supplied and no custom stdin is configured, check if code contains interactive prompts
    const prompts = extractInteractivePrompts(codeToExecute, fileLang);
    if (cleanExplicitStdin === null && prompts.length > 0 && (!effectiveStdin || !effectiveStdin.trim())) {
      setRightPanelTab("output");
      setInteractiveState({
        active: true,
        prompts,
        currentPromptIndex: 0,
        answers: [],
        historyLines: []
      });
      setOutput("");
      setCurrentPromptInput("");
      setInteractiveBanner("");
      setTimeout(() => {
        inlineInputRef.current?.focus();
        terminalInputRef.current?.focus();
      }, 80);
      return;
    }

    setIsRunning(true);
    if (!cleanPromptPrefix) {
      setOutput("");
    }
    setExecutionTime(null);
    setExitCode(null);
    setRightPanelTab("output");

    const startTime = Date.now();

    try {
      const payload = {
        file_id: String(activeFile.id),
        language: String(fileLang),
        code: String(codeToExecute),
        stdin: String(effectiveStdin || ''),
        server: String(compilerEngine),
        autoFallback: Boolean(autoFallback)
      };

      let response;
      try {
        response = await fetch("/api/run_code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch {
        response = await fetch("/api/compile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2) + "s";
      const data = await response.json().catch(() => ({}));

      const finalDuration = data.executionTime || elapsed;
      setExecutionTime(finalDuration);
      if (data.engine) {
        setLastEngineUsed(data.engine);
      }
      if (data.memory) {
        setEngineMemory(data.memory);
      }

      let finalOutputText = "";
      let executionSucceeded = false;
      const hasErrorFlags = Boolean(data.compileError || data.error || (data.exitCode !== undefined && data.exitCode !== 0));
      const computedExitCode = data.exitCode !== undefined ? data.exitCode : (data.success && !hasErrorFlags ? 0 : 1);

      if (data.compileError) {
        finalOutputText = `❌ Compilation Error:\n${data.compileError}`;
        executionSucceeded = false;
      } else if (data.run) {
        const stdout = data.run.stdout || "";
        const stderr = data.run.stderr || "";
        const runOutput = data.run.output || "";
        if (stderr && computedExitCode !== 0) {
          finalOutputText = runOutput || (stdout ? `${stdout}\n❌ Runtime Error:\n${stderr}` : `❌ Runtime Error:\n${stderr}`);
          executionSucceeded = false;
        } else if (stdout) {
          finalOutputText = stdout;
          executionSucceeded = computedExitCode === 0 && stdout.trim().length > 0;
        } else if (stderr) {
          finalOutputText = `❌ Runtime Error:\n${stderr}`;
          executionSucceeded = false;
        } else {
          finalOutputText = "⚠️ Program executed with no console output (exit code 0).";
          executionSucceeded = computedExitCode === 0;
        }
      } else if (data.compile?.stderr && computedExitCode !== 0) {
        finalOutputText = data.compile.output || `❌ Compilation Error:\n${data.compile.stderr}`;
        executionSucceeded = false;
      } else if (data.error && computedExitCode !== 0) {
        finalOutputText = `❌ Error: ${data.error}`;
        executionSucceeded = false;
      } else if (data.output) {
        finalOutputText = data.output;
        executionSucceeded = computedExitCode === 0 && !data.output.startsWith("❌");
      } else {
        finalOutputText = "⚠️ Program executed with no console output.";
        executionSucceeded = false;
      }

      // If interactive prompt pairs were provided, reconstruct the complete sequential terminal interaction
      if (promptPrefix && Array.isArray(promptPrefix) && promptPrefix.length > 0 && executionSucceeded) {
        finalOutputText = reconstructTerminalSession(finalOutputText, promptPrefix);
      } else if (promptPrefix && typeof promptPrefix === 'string' && executionSucceeded) {
        finalOutputText = `${promptPrefix}${finalOutputText}`;
      }

      setOutput(finalOutputText);
      setExitCode(computedExitCode);
      setIsExecutionSuccessful(executionSucceeded);

      // AUTOMATIC DIGITAL OBSERVATION INTEGRATION
      if (executionSucceeded) {
        const currentCode = activeFile.code;
        setExecutedSnapshot({
          code: currentCode,
          output: finalOutputText,
          language: activeFile.language,
          exitCode: 0,
          executionStatus: 'SUCCESS'
        });

        // Automatically populate observation form
        setObservationForm(prev => ({
          ...prev,
          experimentName: activeTask ? (activeTask.title || prev.experimentName) : prev.experimentName,
          programCode: currentCode,
          executionOutput: finalOutputText
        }));

        // Automatically trigger Digital Observation Form for assigned tasks!
        if (activeTask) {
          setAiNotification("🎉 Program executed successfully (Exit Code 0)! Opening Digital Lab Observation Form...");
          setTimeout(() => {
            setIsObservationModalOpen(true);
          }, 800);
        }
      } else {
        if (activeTask) {
          setAiNotification("⚠️ Execution unsuccessful or empty output. Please fix errors and run again.");
          setTimeout(() => setAiNotification(""), 4500);
        }
      }
    } catch (error) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2) + "s";
      setExecutionTime(elapsed);
      setExitCode(1);
      setIsExecutionSuccessful(false);
      setOutput(`❌ Error: ${error.message || "Failed to execute code"}`);
    } finally {
      setIsRunning(false);
    }
  };

  // Handle submission of each interactive value right inside the unified console
  const handleInteractiveInputSubmit = (e) => {
    if (e) e.preventDefault();
    const val = currentPromptInput.trim();

    if (!interactiveState.active) {
      if (val) {
        const newStdin = stdin ? `${stdin}\n${val}` : val;
        setStdin(newStdin);
        setCurrentPromptInput("");
        handleRunCode(newStdin);
      } else {
        handleRunCode();
      }
      return;
    }

    if (!val) return;

    const newAnswers = [...interactiveState.answers, val];
    const nextIdx = interactiveState.currentPromptIndex + 1;

    if (nextIdx < interactiveState.prompts.length) {
      // Advance to next prompt
      setInteractiveState({
        ...interactiveState,
        currentPromptIndex: nextIdx,
        answers: newAnswers,
        historyLines: [...interactiveState.historyLines, { prompt: interactiveState.prompts[interactiveState.currentPromptIndex], answer: val }]
      });
      setCurrentPromptInput("");
      setTimeout(() => {
        inlineInputRef.current?.focus();
        terminalInputRef.current?.focus();
      }, 50);
    } else {
      // All prompts answered! Execute with full collected stdin
      const allPrompts = interactiveState.prompts;
      const allPairs = allPrompts.map((p, idx) => ({ prompt: p, answer: newAnswers[idx] }));
      const fullStdin = newAnswers.join('\n') + '\n';
      setStdin(fullStdin);
      setInteractiveState({ active: false, prompts: [], currentPromptIndex: 0, answers: [], historyLines: [] });
      setCurrentPromptInput("");
      handleRunCode(fullStdin, allPairs);
    }
  };

  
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
    setInteractiveBanner(`✏️ Editing input for Step ${idx + 1} ("${interactiveState.prompts[idx]}"). Edit value and press Enter.`);
    setTimeout(() => {
      inlineInputRef.current?.focus();
      inlineInputRef.current?.select();
      terminalInputRef.current?.focus();
      terminalInputRef.current?.select();
    }, 60);
  };

  // Restart interactive session from beginning
  const handleRestartInteractiveSession = () => {
    const codeToScan = activeFile?.code || "";
    const langToScan = activeFile?.language || "c";
    const prompts = extractInteractivePrompts(codeToScan, langToScan);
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

  runCodeRef.current = handleRunCode;

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCodeRef.current?.();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveRef.current?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Recursive render of File Tree
  const renderTree = (nodes, depth = 0) => {
    const sortedNodes = [...nodes].sort((a, b) => {
      if (a.type === 'folder' && b.type === 'file') return -1;
      if (a.type === 'file' && b.type === 'folder') return 1;
      return a.name.localeCompare(b.name);
    });

    return sortedNodes.map(node => {
      if (searchQuery && node.type === "file" && !node.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return null;
      }

      if (node.type === "folder") {
        const isSelected = selectedFolderId === node.id;
        return (
          <div key={node.id}>
            <div 
              className={`group/folder flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg cursor-pointer transition-all ${isSelected ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'}`}
              style={{ paddingLeft: `${(depth * 12) + 8}px` }}
              onClick={() => {
                const updatedFS = toggleFolder(fileSystem, node.id);
                setSelectedFolderId(node.id);
                const target = getFileById(updatedFS, node.id);
                if (target && target.type === 'folder') {
                  const firstFile = (target.children || []).find(c => c.type === 'file');
                  if (firstFile) {
                    setActiveFileId(firstFile.id);
                  }
                }
                setFileSystem(updatedFS);
              }}
            >
              <div className="flex items-center gap-2 truncate">
                {node.isOpen ? <ChevronDown className="w-3.5 h-3.5 text-zinc-500" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />}
                {node.isOpen ? <FolderOpen className="w-4 h-4 text-violet-400" /> : <Folder className="w-4 h-4 text-violet-400" />}
                <span className="font-semibold tracking-tight truncate">{node.name}</span>
              </div>
              <div className="opacity-0 group-hover/folder:opacity-100 flex items-center gap-1 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => handleOpenRenameFolder(node, e)}
                  className="p-1 hover:text-violet-300 hover:bg-violet-500/20 rounded transition-colors"
                  title="Rename folder"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={(e) => handleOpenDeleteFolder(node, e)}
                  className="p-1 hover:text-rose-400 hover:bg-rose-500/20 rounded transition-colors"
                  title="Delete folder"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
            {node.isOpen && node.children && (
              <div>{renderTree(node.children, depth + 1)}</div>
            )}
          </div>
        );
      }

      // File
      const isActive = activeFileId === node.id;
      const langColor = LANGUAGE_COLORS[node.language] || LANGUAGE_COLORS.python;

      return (
        <div 
          key={node.id}
          onClick={() => {
            setActiveFileId(node.id);
            setSelectedFolderId(null);
          }}
          className={`group flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg cursor-pointer transition-all ${
            isActive 
              ? 'text-white bg-gradient-to-r from-violet-600/25 to-indigo-600/15 border border-violet-500/35 shadow-[0_0_12px_rgba(139,92,246,0.15)] font-semibold' 
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
          }`}
          style={{ paddingLeft: `${(depth * 12) + 22}px` }}
        >
          <div className="flex items-center gap-2 truncate">
            <span className={`w-1.5 h-1.5 rounded-full ${langColor.dot}`} />
            <FileCode2 className={`w-3.5 h-3.5 ${isActive ? 'text-violet-400' : 'text-zinc-500 group-hover:text-zinc-400'}`} />
            <span className="truncate">{node.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-zinc-600 uppercase group-hover:text-zinc-500">
              {node.language}
            </span>
            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
              <button
                type="button"
                onClick={(e) => handleOpenRenameFile(node, e)}
                className="p-1 hover:text-violet-300 hover:bg-violet-500/20 rounded transition-colors"
                title="Rename file"
              >
                <Edit2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={(e) => handleOpenDeleteFile(node, e)}
                className="p-1 hover:text-rose-400 hover:bg-rose-500/20 rounded transition-colors"
                title="Delete file permanently"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      );
    });
  };

  const activeLangConfig = dynamicLangColors[activeFile?.language] || LANGUAGE_COLORS[activeFile?.language] || LANGUAGE_COLORS.python;
  // Search recursively in File System
  const searchInFileSystem = (nodes, query, caseSensitive = false) => {
    if (!query || !query.trim()) return [];
    const results = [];
    const searchNode = (node) => {
      if (node.type === 'file' && node.code) {
        const lines = node.code.split('\n');
        lines.forEach((line, lineIdx) => {
          const matches = caseSensitive 
            ? line.includes(query)
            : line.toLowerCase().includes(query.toLowerCase());
          if (matches) {
            results.push({
              fileId: node.id,
              fileName: node.name,
              language: node.language,
              lineNumber: lineIdx + 1,
              lineText: line.trim()
            });
          }
        });
      }
      if (node.children) {
        node.children.forEach(searchNode);
      }
    };
    (nodes || []).forEach(searchNode);
    return results;
  };

  // Download active file
  const handleDownloadActiveFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Commit changes to local workspace history
  const handleCommitWorkspace = (e) => {
    if (e) e.preventDefault();
    if (!commitMessage.trim()) return;
    const newCommit = {
      id: 'commit-' + Date.now(),
      message: commitMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toLocaleDateString(),
      filesCount: openFilesList.length
    };
    setWorkspaceCommits(prev => [newCommit, ...prev]);
    setCommitMessage("");
    setAiNotification("✓ Changes committed to local workspace history!");
    setTimeout(() => setAiNotification(""), 3500);
  };

  // Context menu trigger
  const handleContextMenu = (e, node) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      targetNode: node
    });
  };

  // Global click listener to close context menu & dropdowns
  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenu(prev => prev.isOpen ? { ...prev, isOpen: false } : prev);
      setActiveMenuDropdown(null);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const activeServerConfig = compilerServers.find(s => s.id === compilerEngine) || compilerServers[0] || COMPILER_SERVERS[0];

  // Parse AI evaluation report if present
  let parsedAiReport = null;
  if (activeObservation?.aiEvaluationReport) {
    try {
      parsedAiReport = JSON.parse(activeObservation.aiEvaluationReport);
    } catch {
      parsedAiReport = null;
    }
  }

  // Check if student modified auto-populated program or output
  const isCodeModified = Boolean(executedSnapshot.code && observationForm.programCode && observationForm.programCode.trim() !== executedSnapshot.code.trim());
  const isOutputModified = Boolean(executedSnapshot.output && observationForm.executionOutput && observationForm.executionOutput.trim() !== executedSnapshot.output.trim());

  return (
    <div className="flex flex-col space-y-3 font-sans text-sm selection:bg-violet-500/30">
      {/* Hidden OneCompiler Embed Bridge */}
      <iframe 
        ref={oneCompilerRef}
        id="onecompiler-iframe" 
        src="https://onecompiler.com/embed?listenToEvents=true&codeChangeEvent=true&version=v1" 
        title="OneCompiler Engine"
        style={{
          position: "absolute",
          top: "-9999px",
          left: "-9999px",
          width: "1px",
          height: "1px",
          border: "none",
          visibility: "hidden"
        }}
      />

      {/* Modal for File/Folder Creation */}
      {modalState.isOpen && (
        <div className="fixed inset-0 bg-black/75 z-[10000] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#10121a] border border-violet-500/30 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-zinc-800 bg-[#141622] flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                {modalState.type === 'folder' ? <FolderPlus className="w-4 h-4 text-violet-400" /> : <FilePlus className="w-4 h-4 text-violet-400" />}
                <span>Create New {modalState.type === 'folder' ? 'Folder' : 'Source File'}</span>
              </h3>
              <button 
                onClick={() => setModalState({ isOpen: false, type: null })}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="p-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    {modalState.type === 'folder' ? 'Folder Name' : 'File Name (e.g. solution.py, Main.java, test.cpp)'}
                  </label>
                  <input
                    autoFocus
                    type="text"
                    value={modalInput}
                    onChange={(e) => setModalInput(e.target.value)}
                    placeholder={modalState.type === 'folder' ? 'e.g., Data Structures' : 'e.g., solution.py, Main.java'}
                    className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 font-mono transition-all"
                  />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalState({ isOpen: false, type: null })}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!modalInput.trim()}
                  className="px-5 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all cursor-pointer"
                >
                  Create {modalState.type === 'folder' ? 'Folder' : 'File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Folder Action Modal: Rename or Delete with confirmation */}
      {folderActionModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-[10001] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#10121a] border border-violet-500/30 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-zinc-800 bg-[#141622] flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                {folderActionModal.action === 'RENAME' ? (
                  <>
                    <Edit2 className="w-4 h-4 text-violet-400" />
                    <span>Rename Folder</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    <span>Delete Folder Confirmation</span>
                  </>
                )}
              </h3>
              <button 
                onClick={() => setFolderActionModal({ isOpen: false, action: null, folderId: null, folderName: '', newName: '', fileCount: 0 })}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              {folderActionModal.action === 'RENAME' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      New Folder Name
                    </label>
                    <input
                      autoFocus
                      type="text"
                      value={folderActionModal.newName}
                      onChange={(e) => setFolderActionModal(prev => ({ ...prev, newName: e.target.value }))}
                      placeholder="Folder name"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-violet-500 font-mono transition-all"
                    />
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      All {folderActionModal.fileCount} file(s) inside this folder will be safely preserved.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setFolderActionModal({ isOpen: false, action: null, folderId: null, folderName: '', newName: '', fileCount: 0 })}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleFolderActionConfirm}
                      disabled={!folderActionModal.newName.trim()}
                      className="px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Save New Name
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                    <p className="font-bold text-sm text-rose-200 mb-1">
                      Are you sure you want to delete folder &quot;{folderActionModal.folderName}&quot;?
                    </p>
                    <p className="leading-relaxed">
                      This folder contains <span className="font-bold font-mono text-white">{folderActionModal.fileCount} file(s)</span>. 
                      Deleting it will remove the folder and its contents.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setFolderActionModal({ isOpen: false, action: null, folderId: null, folderName: '', newName: '', fileCount: 0 })}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleFolderActionConfirm}
                      className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Confirm Delete Folder
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* File Action Modal: Rename or Delete with confirmation */}
      {fileActionModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-[10001] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#10121a] border border-violet-500/30 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-zinc-800 bg-[#141622] flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                {fileActionModal.action === 'RENAME' ? (
                  <>
                    <Edit2 className="w-4 h-4 text-violet-400" />
                    <span>Rename Source File</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    <span>Permanently Delete File Confirmation</span>
                  </>
                )}
              </h3>
              <button 
                onClick={() => setFileActionModal({ isOpen: false, action: null, fileId: null, fileName: '', newName: '' })}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              {fileActionModal.action === 'RENAME' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      New File Name (e.g., Solution.java, main.py, test.cpp)
                    </label>
                    <input
                      autoFocus
                      type="text"
                      value={fileActionModal.newName}
                      onChange={(e) => setFileActionModal(prev => ({ ...prev, newName: e.target.value }))}
                      placeholder="File name"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-violet-500 font-mono transition-all"
                    />
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      Changing the file extension will automatically update syntax highlighting and compiler selection.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setFileActionModal({ isOpen: false, action: null, fileId: null, fileName: '', newName: '' })}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleFileActionConfirm}
                      disabled={!fileActionModal.newName.trim()}
                      className="px-5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Save New Name
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                    <p className="font-bold text-sm text-rose-200 mb-1">
                      Are you sure you want to permanently delete &quot;{fileActionModal.fileName}&quot;?
                    </p>
                    <p className="leading-relaxed">
                      This action is permanent and cannot be undone. All code and history for this file will be permanently erased.
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setFileActionModal({ isOpen: false, action: null, fileId: null, fileName: '', newName: '' })}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleFileActionConfirm}
                      className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer"
                    >
                      Confirm Permanent Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AUTO FIX MODAL: Diagnosis, Explanation, Preview Diff & Apply */}
      {autoFixModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-[10002] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#10121a] border border-amber-500/40 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-zinc-800 bg-[#141622] flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>AUTO FIX – Error Diagnosis & Automated Solution</span>
              </h3>
              <button 
                onClick={() => setAutoFixModal(prev => ({ ...prev, isOpen: false }))}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {autoFixModal.isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
                  <p className="text-sm font-semibold text-zinc-200">Analyzing syntax rules and diagnosing root error...</p>
                  <p className="text-xs text-zinc-500 font-mono">Running AST inspection & compiler heuristic model</p>
                </div>
              ) : (
                <>
                  {/* Diagnosis Card */}
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                    <span className="font-bold text-amber-300 uppercase tracking-wider text-[10px] block">
                      Diagnosed Root Cause
                    </span>
                    <p className="text-zinc-200 font-semibold">{autoFixModal.errorDiagnosis}</p>
                    <p className="text-zinc-400 leading-relaxed text-[11px]">{autoFixModal.explanation}</p>
                  </div>

                  {/* Fixed Code Preview */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-zinc-300 uppercase tracking-wider text-[10px] block">
                      Proposed Fixed Code Preview
                    </span>
                    <pre className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-56 overflow-y-auto">
                      {autoFixModal.fixedCode || '// No changes needed'}
                    </pre>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-[11px] text-zinc-400 font-mono flex items-center gap-2">
                    <Bot className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Applying this fix will log an institutional AI assistance record for faculty review.</span>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setAutoFixModal(prev => ({ ...prev, isOpen: false }))}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyAutoFix}
                      disabled={!autoFixModal.fixedCode}
                      className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg shadow-amber-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Apply Fix to Code Pad</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* OPTIMIZE CODE MODAL: Complexity Comparison, Explanation, Code Preview & Apply */}
      {optimizeModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 z-[10002] flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#10121a] border border-cyan-500/40 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-zinc-800 bg-[#141622] flex items-center justify-between">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>OPTIMIZE CODE – Algorithmic Time & Space Refactor</span>
              </h3>
              <button 
                onClick={() => setOptimizeModal(prev => ({ ...prev, isOpen: false }))}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {optimizeModal.isAnalyzing ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                  <p className="text-sm font-semibold text-zinc-200">Evaluating asymptotic algorithmic complexity (Big-O)...</p>
                  <p className="text-xs text-zinc-500 font-mono">Comparing loop structures, memory allocations, and optimal data structures</p>
                </div>
              ) : (
                <>
                  {/* Big-O Complexity Comparison Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">Current Complexity</span>
                      <div className="text-sm font-bold font-mono text-rose-400">Time: {optimizeModal.timeCurrent}</div>
                      <div className="text-xs font-mono text-zinc-400">Space: {optimizeModal.spaceCurrent}</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/40 space-y-1 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                      <span className="text-[10px] uppercase font-bold text-cyan-300 block">Optimized Complexity</span>
                      <div className="text-sm font-bold font-mono text-emerald-400">Time: {optimizeModal.timeOptimized}</div>
                      <div className="text-xs font-mono text-cyan-300">Space: {optimizeModal.spaceOptimized}</div>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                    <span className="font-bold text-cyan-300 uppercase tracking-wider text-[10px] block mb-1">
                      Optimization Strategy
                    </span>
                    {optimizeModal.explanation}
                  </div>

                  {/* Optimized Code Preview */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-zinc-300 uppercase tracking-wider text-[10px] block">
                      Refactored Code Preview
                    </span>
                    <pre className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-cyan-300 font-mono text-xs overflow-x-auto max-h-56 overflow-y-auto">
                      {optimizeModal.optimizedCode || '// Code already optimal'}
                    </pre>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setOptimizeModal(prev => ({ ...prev, isOpen: false }))}
                      className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                    >
                      Keep Original
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyOptimize}
                      disabled={!optimizeModal.optimizedCode}
                      className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Apply Optimization to Code Pad</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {observationSuccess && (
        <div className="p-3.5 rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-950/40 via-zinc-900 to-emerald-950/30 text-emerald-300 flex items-center justify-between shadow-[0_0_20px_rgba(16,185,129,0.15)] animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{observationSuccess}</span>
          </div>
          <button 
            onClick={() => setObservationSuccess(null)}
            className="text-xs text-emerald-400 hover:text-white font-mono px-2 py-0.5 rounded hover:bg-emerald-500/20 cursor-pointer"
          >
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* ACADEMIC LAB TASK PRO HEADER BANNER (WHEN ACTIVE) */}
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
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                isExecutionSuccessful
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
              }`}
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

      {/* SMART DIGITAL LAB OBSERVATION MODAL */}
      {isObservationModalOpen && activeTask && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-4xl max-h-[92vh] bg-[#0F1018] border border-violet-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Official Academic Header */}
            <div className="p-5 border-b border-zinc-800/90 bg-[#141624] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-violet-400 font-extrabold block">
                  🏛️ Bonam Venkatachalam Engineering College (Autonomous) • Department of CSE
                </span>
                <h3 className="font-extrabold text-base text-white mt-0.5 flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-violet-400" />
                  Digital Laboratory Observation & Automated Assessment Record
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Assigned Faculty: <strong className="text-violet-300">{activeTask.faculty?.fullName}</strong> ({activeTask.faculty?.email})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewObservationMode(!previewObservationMode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    previewObservationMode 
                      ? 'bg-violet-600 text-white border-violet-500' 
                      : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:text-white'
                  }`}
                >
                  {previewObservationMode ? '✏️ Edit Form' : '👁️ Printable Preview'}
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
                  title="Print / Download PDF"
                >
                  <Printer className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsObservationModalOpen(false)}
                  className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitObservation} className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Faculty Correction Required Alert */}
              {activeObservation?.status === 'CORRECTION_REQUIRED' && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 space-y-1.5 animate-in fade-in">
                  <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Correction Requested by Faculty: {activeTask.faculty?.fullName}</span>
                  </div>
                  <p className="text-xs text-amber-100/90 pl-6">
                    <strong>Faculty Remarks:</strong> &quot;{activeObservation.facultyRemarks || activeObservation.feedback || 'Please update your algorithm and verify output before resubmission.'}&quot;
                  </p>
                  <p className="text-[11px] text-amber-300/80 pl-6 italic">
                    You can edit the fields below and click &quot;Resubmit to Faculty&quot;.
                  </p>
                </div>
              )}

              {/* Faculty Approved Banner */}
              {(activeObservation?.status === 'APPROVED' || activeObservation?.status === 'EVALUATED') && (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-400" />
                      Approved & Evaluated by Faculty: {activeTask.faculty?.fullName}
                    </span>
                    <span className="text-base font-mono font-black text-emerald-300">
                      Final Marks: {activeObservation.facultyFinalMarks ?? activeObservation.marksAwarded} / 10 Marks
                    </span>
                  </div>
                  {activeObservation.facultyRemarks && (
                    <p className="text-xs text-emerald-200 italic pt-1">
                      Faculty Remarks: &quot;{activeObservation.facultyRemarks}&quot;
                    </p>
                  )}
                </div>
              )}

              {/* Student Metadata Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800/80 text-xs font-mono">
                <div>
                  <span className="text-zinc-500 block text-[10px]">Student Name</span>
                  <span className="text-white font-bold">{studentProfile.name}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">Roll Number</span>
                  <span className="text-violet-300 font-bold">{studentProfile.rollNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">Section</span>
                  <span className="text-indigo-300 font-bold">{activeTask.section?.name || 'CSE-A'}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px]">Programming Language</span>
                  <span className="text-emerald-400 font-bold uppercase">{executedSnapshot.language || activeFile?.language || activeTask.language}</span>
                </div>
              </div>

              {/* 1. Experiment Number & Name */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Exp Number
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`Exp ${activeTask.experimentNumber}`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-violet-300 font-mono font-bold"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1">
                    Experiment Title / Name
                  </label>
                  <input
                    type="text"
                    value={observationForm.experimentName || activeTask.title}
                    onChange={(e) => setObservationForm({ ...observationForm, experimentName: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-white font-semibold focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {/* 2. Aim Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Aim of the Experiment (Enter manually) *</span>
                  <span className="text-[10px] text-zinc-500 font-normal">Student Manual Input</span>
                </label>
                <textarea
                  rows={2}
                  value={observationForm.aim}
                  onChange={(e) => setObservationForm({ ...observationForm, aim: e.target.value })}
                  required
                  placeholder="State the objective of this laboratory experiment..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-sans"
                />
              </div>

              {/* 3. Algorithm Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Algorithm / Step-by-Step Logic (Enter manually) *</span>
                  <span className="text-[10px] text-zinc-500 font-normal">Student Manual Input</span>
                </label>
                <textarea
                  rows={4}
                  value={observationForm.algorithm}
                  onChange={(e) => setObservationForm({ ...observationForm, algorithm: e.target.value })}
                  required
                  placeholder="Step 1: Start&#10;Step 2: Read input values&#10;Step 3: Implement core logic&#10;Step 4: Display the result&#10;Step 5: Stop"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-mono leading-relaxed"
                />
              </div>

              {/* 4. Program Source Code (Auto-populated with Execution Snapshot) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Program Source Code (Auto-fetched from Code Space) *
                    </label>
                    {isCodeModified && (
                      <span className="text-[10px] text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono">
                        ⚠️ Manually Edited (Original snapshot kept)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {executedSnapshot.code && isCodeModified && (
                      <button
                        type="button"
                        onClick={() => setObservationForm({ ...observationForm, programCode: executedSnapshot.code })}
                        className="text-[10px] text-violet-300 hover:text-white underline cursor-pointer"
                      >
                        Reset to Executed Code
                      </button>
                    )}
                    <span className="text-[11px] font-mono text-zinc-500">
                      {(observationForm.programCode || activeFile?.code || '').split('\n').length} lines
                    </span>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={observationForm.programCode || activeFile?.code || ''}
                  onChange={(e) => setObservationForm({ ...observationForm, programCode: e.target.value })}
                  placeholder="// Paste or write source code here..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-emerald-400 font-mono leading-relaxed focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* 5. Program Output (Auto-populated from Verified Compiler Output) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                      Program Output (Auto-fetched from Compiler Execution) *
                    </label>
                    {isOutputModified && (
                      <span className="text-[10px] text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono">
                        ⚠️ Manually Edited (Original snapshot kept)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/25">
                      Verified Exit Code: 0
                    </span>
                    {executedSnapshot.output && isOutputModified && (
                      <button
                        type="button"
                        onClick={() => setObservationForm({ ...observationForm, executionOutput: executedSnapshot.output })}
                        className="text-[10px] text-violet-300 hover:text-white underline cursor-pointer"
                      >
                        Reset Output
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={observationForm.executionOutput || output || ''}
                  onChange={(e) => setObservationForm({ ...observationForm, executionOutput: e.target.value })}
                  placeholder="Compiler output will appear here automatically after execution..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 font-mono leading-relaxed focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* 6. Result Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Result & Conclusion (Enter manually) *</span>
                  <span className="text-[10px] text-zinc-500 font-normal">Student Manual Input</span>
                </label>
                <textarea
                  rows={2}
                  value={observationForm.result}
                  onChange={(e) => setObservationForm({ ...observationForm, result: e.target.value })}
                  required
                  placeholder="State the final outcome and verification conclusion..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 font-sans"
                />
              </div>

              {/* 7. Student Remarks Field */}
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Student Remarks / Notes (Optional)</span>
                  <span className="text-[10px] text-zinc-500 font-normal">Student Remarks</span>
                </label>
                <input
                  type="text"
                  value={observationForm.studentRemarks}
                  onChange={(e) => setObservationForm({ ...observationForm, studentRemarks: e.target.value })}
                  placeholder="e.g. Executed successfully with optimal time complexity."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500"
                />
              </div>

              {/* 8. AUTOMATED AI EVALUATION REPORT (10 MARKS BREAKDOWN) */}
              {parsedAiReport && (
                <div className="p-4 rounded-2xl bg-[#141522] border border-violet-500/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-xs font-bold text-violet-300 flex items-center gap-1.5 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-violet-400" />
                      Automated AI Evaluation Report (Provisional: 10 Marks Scale)
                    </span>
                    <span className="font-mono font-black text-sm text-violet-300 bg-violet-500/20 px-2.5 py-0.5 rounded-full border border-violet-500/30">
                      Score: {parsedAiReport.totalMarks} / 10
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                      <span className="text-[10px] text-zinc-500 block truncate">1. Correctness</span>
                      <strong className="text-white font-mono text-sm">{parsedAiReport.breakdown?.programCorrectness?.score ?? 0} / 3</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                      <span className="text-[10px] text-zinc-500 block truncate">2. Output & Tests</span>
                      <strong className="text-white font-mono text-sm">{parsedAiReport.breakdown?.outputAccuracy?.score ?? 0} / 3</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                      <span className="text-[10px] text-zinc-500 block truncate">3. Algorithm</span>
                      <strong className="text-white font-mono text-sm">{parsedAiReport.breakdown?.algorithmCorrectness?.score ?? 0} / 2</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                      <span className="text-[10px] text-zinc-500 block truncate">4. Completeness</span>
                      <strong className="text-white font-mono text-sm">{parsedAiReport.breakdown?.observationCompleteness?.score ?? 0} / 1</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
                      <span className="text-[10px] text-zinc-500 block truncate">5. Code Quality</span>
                      <strong className="text-white font-mono text-sm">{parsedAiReport.breakdown?.codeQuality?.score ?? 0} / 1</strong>
                    </div>
                  </div>

                  {parsedAiReport.identifiedMistakes && parsedAiReport.identifiedMistakes.length > 0 && (
                    <div className="text-xs text-rose-300 space-y-1 pt-1">
                      <strong className="text-[11px] uppercase tracking-wider block text-rose-400">Identified Observations:</strong>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {parsedAiReport.identifiedMistakes.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="text-[11px] text-zinc-400 italic">
                    ℹ️ AI evaluation marks are provisional recommendations. Final academic marks are awarded by faculty <strong>{activeTask.faculty?.fullName}</strong>.
                  </p>
                </div>
              )}

              {/* Submission Destination Confirmation */}
              <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/25 text-xs text-violet-300 flex items-center gap-2.5">
                <Send className="w-4 h-4 flex-shrink-0 text-violet-400" />
                <span>
                  This digital observation will be delivered directly to your assigned faculty <strong>{activeTask.faculty?.fullName}</strong> ({activeTask.faculty?.email}) for review and final marks entry.
                </span>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 flex items-center justify-between gap-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={isSubmittingObservation}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
                  title="Save draft without submitting to faculty"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSubmittingObservation ? 'animate-spin' : ''}`} />
                  <span>Save Draft</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsObservationModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingObservation || (!observationForm.programCode && !activeFile?.code)}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all cursor-pointer"
                  >
                    {isSubmittingObservation ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Evaluating & Submitting...</span>
                      </>
                    ) : activeObservation?.status === 'CORRECTION_REQUIRED' ? (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Resubmit Corrected Observation ➔</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Confirm & Submit for Evaluation ➔</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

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

                    {/* Restart Execution Button */}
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
                          {/* Completed Prompt Steps with user entered values & In-console Edit Action */}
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


      {/* Floating AI Socratic Teaching Assistant Drawer */}
      <AIChatDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        code={activeFile ? activeFile.code : ""}
        language={activeFile ? LANGUAGE_DISPLAY_NAME[activeFile.language] || activeFile.language : "Python"}
        problem={{
          title: activeFile ? activeFile.name : "Codespace Project",
          description: `Codespace workspace editing ${activeFile?.name || 'main'} in ${activeFile?.language || 'Python'}.`
        }}
        errorLogs={output && (output.includes("❌") || output.includes("Error") || output.includes("STDERR")) ? output : ""}
        onApplyCode={applyCodeToEditor}
      />
    </div>
  );
}

export default function CodespacePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh] text-zinc-400 font-mono text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-2 text-violet-400" />
        Loading Codespace Environment...
      </div>
    }>
      <CodespaceContent />
    </Suspense>
  );
}
