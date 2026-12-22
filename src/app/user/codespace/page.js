'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Editor from '@monaco-editor/react';
import {
  FilePlus,
  FolderPlus,
  Folder,
  FolderOpen,
  FileCode2,
  ChevronRight,
  ChevronDown,
  Trash2,
  Edit2,
  Play,
  Info,
  X,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eraser,
  Save,
  Check,
} from 'lucide-react';
import { extractInteractivePrompts, reconstructTerminalSession } from '@/lib/compiler/terminalInteractive';

const DEFAULT_LANGUAGES = [
  { id: 'python', name: 'Python', ext: 'py', starter: '# Write your Python code here\nprint("Hello, World!")\n' },
  { id: 'c', name: 'C', ext: 'c', starter: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n' },
  { id: 'cpp', name: 'C++', ext: 'cpp', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n' },
  { id: 'java', name: 'Java', ext: 'java', starter: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n' },
  { id: 'javascript', name: 'JavaScript', ext: 'js', starter: '// Write your JavaScript code here\nconsole.log("Hello, World!");\n' },
  { id: 'typescript', name: 'TypeScript', ext: 'ts', starter: '// Write your TypeScript code here\nconsole.log("Hello, World!");\n' },
  { id: 'go', name: 'Go', ext: 'go', starter: 'package main\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n' },
  { id: 'rust', name: 'Rust', ext: 'rs', starter: 'fn main() {\n    println!("Hello, World!");\n}\n' },
];

const DEFAULT_SERVERS = [
  { id: 'default', name: 'Default Server' },
  { id: 'local', name: 'Host Native Sandbox' },
  { id: 'onlinecompiler', name: 'OnlineCompiler.io' },
  { id: 'jdoodle', name: 'JDoodle' },
  { id: 'codapi', name: 'Codapi' },
  { id: 'ce_judge', name: 'Judge0 CE' },
];

function inferLanguageFromFile(fileName) {
  const ext = (fileName || '').split('.').pop()?.toLowerCase();
  const map = { py: 'python', c: 'c', cpp: 'cpp', cc: 'cpp', java: 'java', js: 'javascript', ts: 'typescript', go: 'go', rs: 'rust' };
  return map[ext] || null;
}

function detectInputPrompts(code, language) {
  if (!code || typeof code !== 'string') return [];
  const lang = (language || '').toLowerCase();
  const extracted = extractInteractivePrompts(code, lang);
  if (extracted.length > 0) return extracted;
  const needsStdin =
    (lang === 'python' && /\binput\s*\(/.test(code)) ||
    (lang === 'c' && /\b(scanf|getchar|fgets|gets)\s*\(/.test(code)) ||
    (lang === 'cpp' && (/\bcin\s*>>/.test(code) || /\bgetline\s*\(\s*cin/.test(code) || /\bscanf\s*\(/.test(code))) ||
    (lang === 'java' && /\b(Scanner|BufferedReader|nextInt|nextDouble|nextLine|nextFloat|nextLong|readLine)\b/.test(code)) ||
    (lang === 'go' && /\bfmt\.Scan/.test(code)) ||
    (lang === 'rust' && /\bread_line\s*\(/.test(code)) ||
    ((lang === 'javascript' || lang === 'typescript') && /\b(readline|readFileSync\s*\(\s*0|prompt\s*\()/.test(code));
  return needsStdin ? ['Enter input value(s): '] : [];
}

function extractErrorLocation(stderr) {
  if (!stderr) return null;
  const lineCol = stderr.match(/(?:line\s+(\d+)|:(\d+):(\d+)|Line\s+(\d+))/i);
  if (!lineCol) return null;
  const line = lineCol[1] || lineCol[2] || lineCol[4];
  const col = lineCol[3];
  return col ? `Line ${line}, Column ${col}` : `Line ${line}`;
}

const INITIAL_TREE = [
  {
    id: 'folder-main',
    name: 'workspace',
    type: 'folder',
    isOpen: true,
    children: [
      { id: 'file-main-py', name: 'main.py', type: 'file', language: 'python', code: DEFAULT_LANGUAGES[0].starter },
    ],
  },
];

function findFileById(nodes, id) {
  for (const node of nodes) {
    if (node.type === 'file' && node.id === id) return node;
    if (node.type === 'folder' && node.children) {
      const found = findFileById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function findFirstFile(nodes) {
  for (const node of nodes) {
    if (node.type === 'file') return node;
    if (node.type === 'folder' && node.children) {
      const found = findFirstFile(node.children);
      if (found) return found;
    }
  }
  return null;
}

function updateFileInTree(nodes, id, updater) {
  return nodes.map(node => {
    if (node.id === id) return updater(node);
    if (node.type === 'folder' && node.children) {
      return { ...node, children: updateFileInTree(node.children, id, updater) };
    }
    return node;
  });
}

function deleteNodeInTree(nodes, id) {
  return nodes
    .filter(node => node.id !== id)
    .map(node => (node.type === 'folder' && node.children ? { ...node, children: deleteNodeInTree(node.children, id) } : node));
}

function addNodeToFolder(nodes, folderId, newNode) {
  if (!folderId) return [...nodes, newNode];
  return nodes.map(node => {
    if (node.type === 'folder' && node.id === folderId) {
      return { ...node, isOpen: true, children: [...(node.children || []), newNode] };
    }
    if (node.type === 'folder' && node.children) {
      return { ...node, children: addNodeToFolder(node.children, folderId, newNode) };
    }
    return node;
  });
}

function CodeSpaceInner() {
  const searchParams = useSearchParams();
  const taskId = searchParams?.get('taskId') || '';

  const [fileSystem, setFileSystem] = useState(INITIAL_TREE);
  const [activeFileId, setActiveFileId] = useState('file-main-py');
  const [selectedFolderId, setSelectedFolderId] = useState('folder-main');

  const [servers, setServers] = useState(DEFAULT_SERVERS);
  const [languages, setLanguages] = useState(DEFAULT_LANGUAGES);
  const [selectedServer, setSelectedServer] = useState('default');
  const [selectedLanguage, setSelectedLanguage] = useState('python');

  const [creatingType, setCreatingType] = useState(null);
  const [newItemName, setNewItemName] = useState('');
  const [explorerError, setExplorerError] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'error'
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [taskInfo, setTaskInfo] = useState(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  const [stdinText, setStdinText] = useState('');
  const [terminalLines, setTerminalLines] = useState([]);
  const [execState, setExecState] = useState(null);
  const [obsSavedMsg, setObsSavedMsg] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [lastExecMeta, setLastExecMeta] = useState(null);

  const saveTimerRef = useRef(null);
  const terminalEndRef = useRef(null);
  const activeFile = findFileById(fileSystem, activeFileId);
  const code = activeFile?.code ?? '';

  useEffect(() => {
    fetch('/api/codespace/config')
      .then(r => r.json())
      .then(data => {
        if (data?.success) {
          if (Array.isArray(data.servers) && data.servers.length > 0) {
            setServers(data.servers.map(s => ({ id: s.id, name: s.name })));
            const def = data.servers.find(s => s.isDefault) || data.servers[0];
            if (def) setSelectedServer(def.id);
          }
          if (Array.isArray(data.languages) && data.languages.length > 0) {
            setLanguages(
              data.languages.map(l => ({
                id: l.id,
                name: l.name,
                ext: DEFAULT_LANGUAGES.find(d => d.id === l.id)?.ext || 'txt',
                starter: l.defaultCode || DEFAULT_LANGUAGES.find(d => d.id === l.id)?.starter || '',
              }))
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') : null;
    const localKey = `codex-simple-ws-${userId || 'guest'}`;

    const applyWorkspace = (raw) => {
      try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(parsed?.fileSystem) && parsed.fileSystem.length > 0) {
          setFileSystem(parsed.fileSystem);
          const targetId = parsed.activeFileId && findFileById(parsed.fileSystem, parsed.activeFileId)
            ? parsed.activeFileId
            : findFirstFile(parsed.fileSystem)?.id;
          if (targetId) {
            setActiveFileId(targetId);
            const f = findFileById(parsed.fileSystem, targetId);
            if (f?.language) setSelectedLanguage(f.language);
          }
          return true;
        }
      } catch {}
      return false;
    };

    try {
      const cached = localStorage.getItem(localKey);
      if (cached) applyWorkspace(cached);
    } catch {}

    if (userId) {
      fetch(`/api/workspace?userId=${encodeURIComponent(userId)}`)
        .then(r => r.json())
        .then(data => {
          if (data?.success && data.workspaceData) {
            applyWorkspace(data.workspaceData);
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!taskId) {
      setTaskInfo(null);
      return;
    }
    const userId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') : '';
    fetch(`/api/student/tasks?studentId=${encodeURIComponent(userId || '')}`, { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (data?.success && Array.isArray(data.tasks)) {
          const found = data.tasks.find(t => t.id === taskId);
          if (found) {
            setTaskInfo(found);
            if (found.language) setSelectedLanguage(found.language.toLowerCase());
            if (found.starterCode) {
              setFileSystem(prev =>
                updateFileInTree(prev, activeFileId, f => ({
                  ...f,
                  code: f.code?.trim() ? f.code : found.starterCode,
                  language: (found.language || f.language).toLowerCase(),
                }))
              );
            }
          }
        }
      })
      .catch(() => {});
  }, [taskId]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines]);

  const flushSaveNow = async (nextTree, nextActiveId) => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') : null;
    const localKey = `codex-simple-ws-${userId || 'guest'}`;
    const payload = { fileSystem: nextTree, activeFileId: nextActiveId };
    try { localStorage.setItem(localKey, JSON.stringify(payload)); } catch {}
    if (!userId) {
      setSaveStatus('saved');
      return;
    }
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, workspaceData: payload }),
      });
      setSaveStatus(res.ok ? 'saved' : 'error');
    } catch {
      setSaveStatus('error');
    }
  };

  const persistWorkspace = (nextTree, nextActiveId, immediate = false) => {
    const userId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') : null;
    const localKey = `codex-simple-ws-${userId || 'guest'}`;
    const payload = { fileSystem: nextTree, activeFileId: nextActiveId };
    try { localStorage.setItem(localKey, JSON.stringify(payload)); } catch {}
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    if (immediate) {
      flushSaveNow(nextTree, nextActiveId);
      return;
    }
    if (userId) {
      setSaveStatus('saving');
      saveTimerRef.current = setTimeout(() => {
        flushSaveNow(nextTree, nextActiveId);
      }, 500);
    }
  };

  const handleCodeChange = (newValue) => {
    const val = newValue ?? '';
    setExecState(null);
    setObsSavedMsg(null);
    setFileSystem(prev => {
      const next = updateFileInTree(prev, activeFileId, f => ({ ...f, code: val }));
      persistWorkspace(next, activeFileId);
      return next;
    });
  };

  const handleLanguageChange = (nextLang) => {
    setSelectedLanguage(nextLang);
    setExecState(null);
    setObsSavedMsg(null);
    setFileSystem(prev => {
      const next = updateFileInTree(prev, activeFileId, f => ({ ...f, language: nextLang }));
      persistWorkspace(next, activeFileId);
      return next;
    });
  };

  const handleSelectFile = (file) => {
    setActiveFileId(file.id);
    setExecState(null);
    setObsSavedMsg(null);
    const inferred = file.language || inferLanguageFromFile(file.name);
    if (inferred) setSelectedLanguage(inferred);
    persistWorkspace(fileSystem, file.id);
  };

  const handleToggleFolder = (folderId) => {
    setSelectedFolderId(folderId);
    setFileSystem(prev => {
      const next = updateFileInTree(prev, folderId, f => ({ ...f, isOpen: !f.isOpen }));
      persistWorkspace(next, activeFileId);
      return next;
    });
  };

  const handleCreateItem = (e) => {
    e.preventDefault();
    setExplorerError(null);
    const clean = newItemName.trim();
    if (!clean) {
      setExplorerError('Name cannot be empty.');
      return;
    }
    if (/[\\/:*?"<>|]/.test(clean)) {
      setExplorerError('Invalid characters in name.');
      return;
    }
    const findFolderChildren = (nodes, folderId) => {
      if (!folderId) return nodes;
      for (const n of nodes) {
        if (n.type === 'folder' && n.id === folderId) return n.children || [];
        if (n.type === 'folder' && n.children) {
          const found = findFolderChildren(n.children, folderId);
          if (found) return found;
        }
      }
      return nodes;
    };
    const siblings = findFolderChildren(fileSystem, selectedFolderId);
    if (siblings.some(s => s.name.toLowerCase() === clean.toLowerCase())) {
      setExplorerError(`"${clean}" already exists here.`);
      return;
    }
    const id = `${creatingType}-${Date.now()}`;
    if (creatingType === 'folder') {
      const next = addNodeToFolder(fileSystem, selectedFolderId, { id, name: clean, type: 'folder', isOpen: true, children: [] });
      setFileSystem(next);
      setSelectedFolderId(id);
      persistWorkspace(next, activeFileId, true);
    } else {
      const lang = inferLanguageFromFile(clean) || selectedLanguage;
      const starter = languages.find(l => l.id === lang)?.starter || '';
      const next = addNodeToFolder(fileSystem, selectedFolderId, { id, name: clean, type: 'file', language: lang, code: starter });
      setFileSystem(next);
      setActiveFileId(id);
      setSelectedLanguage(lang);
      persistWorkspace(next, id, true);
    }
    setNewItemName('');
    setCreatingType(null);
  };

  const handleStartRename = (node, e) => {
    e.stopPropagation();
    setRenamingId(node.id);
    setRenameValue(node.name);
  };

  const handleConfirmRename = (e) => {
    e.preventDefault();
    const clean = renameValue.trim();
    if (!clean || !renamingId) { setRenamingId(null); return; }
    setFileSystem(prev => {
      const next = updateFileInTree(prev, renamingId, node => {
        if (node.type === 'file') {
          const inferred = inferLanguageFromFile(clean) || node.language;
          if (node.id === activeFileId && inferred) setSelectedLanguage(inferred);
          return { ...node, name: clean, language: inferred };
        }
        return { ...node, name: clean };
      });
      persistWorkspace(next, activeFileId);
      return next;
    });
    setRenamingId(null);
    setRenameValue('');
  };

  const handleDeleteNode = (nodeId, e) => {
    e.stopPropagation();
    const next = deleteNodeInTree(fileSystem, nodeId);
    setFileSystem(next);
    const fallback = nodeId === activeFileId ? findFirstFile(next) : findFileById(next, activeFileId);
    const nextActive = fallback?.id || '';
    setActiveFileId(nextActive);
    if (nodeId === selectedFolderId) setSelectedFolderId(null);
    persistWorkspace(next, nextActive);
  };

  const syncDigitalObservation = async (executedCode, finalOutput, lang) => {
    if (!taskId) return;
    try {
      const userId = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-id') : '';
      const rollNumber = typeof window !== 'undefined' ? localStorage.getItem('nextgen-user-studentid') || '' : '';
      const email = typeof window !== 'undefined' ? localStorage.getItem('bvcec-user-email') || '' : '';
      const res = await fetch('/api/student/observation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          studentId: userId,
          rollNumber,
          email,
          programCode: executedCode,
          executionOutput: finalOutput,
          executedCodeSnapshot: executedCode,
          executedOutputSnapshot: finalOutput,
          executedLanguage: lang,
          executionStatus: 'SUCCESS',
          exitCode: 0,
          isDraft: true,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) setObsSavedMsg('Execution saved to Digital Observation');
    } catch {}
  };

  const executeWithStdin = async (stdinValue, promptPairs = []) => {
    setIsRunning(true);
    setExecState(null);
    setObsSavedMsg(null);
    setLastExecMeta(null);

    try {
      const res = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: selectedLanguage, code, stdin: stdinValue, serverId: selectedServer, autoFallback: true }),
      });
      const data = await res.json();
      const stdout = data?.run?.stdout ?? data?.run?.output ?? '';
      const stderr = data?.compile?.stderr || data?.run?.stderr || '';
      const exitCode = data?.exitCode ?? (res.ok ? 0 : 1);
      const hasError = !res.ok || exitCode !== 0 || Boolean(stderr && /error|syntax|exception|traceback|undefined|expected|failed|segmentation/i.test(stderr));

      const nextLines = [];
      if (hasError) {
        const location = extractErrorLocation(stderr);
        const detail = stderr || data?.error || data?.status?.description || 'Execution failed with an unknown error.';
        setExecState({ ok: false, message: location ? `Error Occurred (${location})` : 'Error Occurred', location });
        nextLines.push({ type: 'errHeader', text: location ? `Error Occurred — Location: ${location}` : 'Error Occurred' });
        if (stdout) nextLines.push({ type: 'out', text: stdout });
        nextLines.push({ type: 'err', text: detail });
      } else {
        const reconstructed = promptPairs.length > 0 ? reconstructTerminalSession(stdout, promptPairs) : stdout;
        setExecState({ ok: true, message: 'Executed successfully — 0 errors' });
        nextLines.push({ type: 'out', text: reconstructed || '(Program finished with no output)' });
        await syncDigitalObservation(code, reconstructed || stdout, selectedLanguage);
      }

      setTerminalLines(nextLines);
      setLastExecMeta({ exitCode, time: data?.executionTime || `${data?.executionTimeMs || 0}ms` });
    } catch (err) {
      setExecState({ ok: false, message: 'Error Occurred' });
      setTerminalLines([{ type: 'errHeader', text: 'Error Occurred' }, { type: 'err', text: err.message || 'Network error while executing code.' }]);
    } finally {
      setIsRunning(false);
    }
  };

  const handleRun = async () => {
    if (!code.trim()) {
      setExecState({ ok: false, message: 'Error Occurred' });
      setTerminalLines([{ type: 'errHeader', text: 'Error Occurred' }, { type: 'err', text: 'Editor is empty. Please write your program before executing.' }]);
      return;
    }
    setTerminalLines([]);
    setExecState(null);
    setObsSavedMsg(null);
    setLastExecMeta(null);
    await executeWithStdin(stdinText, []);
  };

  const renderTree = (nodes, depth = 0) =>
    nodes.map(node => {
      const isRenaming = renamingId === node.id;
      if (node.type === 'folder') {
        return (
          <div key={node.id}>
            <div
              onClick={() => !isRenaming && handleToggleFolder(node.id)}
              style={{ paddingLeft: `${8 + depth * 12}px` }}
              className={`group flex items-center justify-between pr-1.5 py-1 text-[12px] cursor-pointer select-none ${
                selectedFolderId === node.id ? 'bg-zinc-800/80 text-white' : 'text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                {node.isOpen ? <ChevronDown className="w-3.5 h-3.5 shrink-0 text-zinc-500" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0 text-zinc-500" />}
                {node.isOpen ? <FolderOpen className="w-3.5 h-3.5 shrink-0 text-amber-400" /> : <Folder className="w-3.5 h-3.5 shrink-0 text-amber-400" />}
                {isRenaming ? (
                  <form onSubmit={handleConfirmRename} className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                    <input autoFocus type="text" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onBlur={handleConfirmRename} onKeyDown={(e) => e.key === 'Escape' && setRenamingId(null)} className="w-full bg-zinc-950 border border-violet-500 rounded px-1 py-0.5 text-[11px] text-white focus:outline-none" />
                  </form>
                ) : (
                  <span className="truncate">{node.name}</span>
                )}
              </div>
              {!isRenaming && (
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 shrink-0">
                  <button type="button" onClick={(e) => handleStartRename(node, e)} className="text-zinc-500 hover:text-sky-400 p-0.5" title="Rename folder"><Edit2 className="w-3 h-3" /></button>
                  <button type="button" onClick={(e) => handleDeleteNode(node.id, e)} className="text-zinc-500 hover:text-rose-400 p-0.5" title="Delete folder"><Trash2 className="w-3 h-3" /></button>
                </div>
              )}
            </div>
            {node.isOpen && node.children && renderTree(node.children, depth + 1)}
          </div>
        );
      }

      return (
        <div
          key={node.id}
          onClick={() => !isRenaming && handleSelectFile(node)}
          style={{ paddingLeft: `${22 + depth * 12}px` }}
          className={`group flex items-center justify-between pr-1.5 py-1 text-[12px] cursor-pointer select-none ${
            activeFileId === node.id ? 'bg-violet-600/25 text-white border-l-2 border-violet-500' : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/40'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <FileCode2 className="w-3.5 h-3.5 shrink-0 text-sky-400" />
            {isRenaming ? (
              <form onSubmit={handleConfirmRename} className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
                <input autoFocus type="text" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} onBlur={handleConfirmRename} onKeyDown={(e) => e.key === 'Escape' && setRenamingId(null)} className="w-full bg-zinc-950 border border-violet-500 rounded px-1 py-0.5 text-[11px] text-white focus:outline-none" />
              </form>
            ) : (
              <span className="truncate">{node.name}</span>
            )}
          </div>
          {!isRenaming && (
            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 shrink-0">
              <button type="button" onClick={(e) => handleStartRename(node, e)} className="text-zinc-500 hover:text-sky-400 p-0.5" title="Rename file"><Edit2 className="w-3 h-3" /></button>
              <button type="button" onClick={(e) => handleDeleteNode(node.id, e)} className="text-zinc-500 hover:text-rose-400 p-0.5" title="Delete file"><Trash2 className="w-3 h-3" /></button>
            </div>
          )}
        </div>
      );
    });

  return (
    <div className="h-[calc(100vh-56px)] w-full flex flex-col bg-[#0e0e14] text-zinc-100 text-[12px] overflow-hidden">
      <header className="h-10 shrink-0 flex items-center justify-between px-3 bg-[#14141d] border-b border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          {taskInfo && (
            <Link href="/user/tasks" className="text-zinc-400 hover:text-white p-1 rounded" title="Back to Tasks">
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          )}
          <span className="text-[12px] font-semibold text-white truncate">
            {taskInfo ? `Exp ${taskInfo.experimentNumber}: ${taskInfo.title}` : 'Codespace'}
          </span>
          <button type="button" onClick={() => setIsInfoOpen(true)} className="w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/40 text-violet-300 hover:bg-violet-500/35 flex items-center justify-center shrink-0 cursor-pointer" title="View task aim, instructions & observation">
            <Info className="w-3 h-3" />
          </button>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => flushSaveNow(fileSystem, activeFileId)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-semibold text-zinc-200 cursor-pointer"
            title="Save workspace to database"
          >
            <Save className="w-3 h-3 text-emerald-400" />
            {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'error' ? 'Save failed' : 'Save'}
          </button>
          <span className="text-[11px] font-mono text-zinc-500 truncate max-w-[160px]">{activeFile?.name || 'No file selected'}</span>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <aside className="w-52 shrink-0 flex flex-col bg-[#111118] border-r border-zinc-800 overflow-hidden">
          <div className="h-9 shrink-0 flex items-center justify-between px-2.5 border-b border-zinc-800">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Explorer</span>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => { setCreatingType('file'); setNewItemName(''); }} className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer" title="Add File"><FilePlus className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => { setCreatingType('folder'); setNewItemName(''); }} className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer" title="Add Folder"><FolderPlus className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          {creatingType && (
            <form onSubmit={handleCreateItem} className="p-2 border-b border-zinc-800 bg-zinc-950/60 space-y-1">
              <div className="flex items-center gap-1">
                <input type="text" autoFocus value={newItemName} onChange={(e) => { setNewItemName(e.target.value); setExplorerError(null); }} placeholder={creatingType === 'file' ? 'filename.py' : 'folder-name'} className="flex-1 min-w-0 bg-zinc-900 border border-violet-500/60 rounded px-2 py-1 text-[11px] text-white focus:outline-none" />
                <button type="submit" className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer" title="Create"><Check className="w-3 h-3" /></button>
                <button type="button" onClick={() => { setCreatingType(null); setExplorerError(null); }} className="p-1 text-zinc-500 hover:text-white cursor-pointer" title="Cancel"><X className="w-3 h-3" /></button>
              </div>
              {explorerError && <p className="text-[10px] text-rose-400">{explorerError}</p>}
            </form>
          )}

          <div className="flex-1 overflow-y-auto py-1">
            {fileSystem.length === 0 ? <p className="px-3 py-4 text-[11px] text-zinc-500">Click + to add a file or folder.</p> : renderTree(fileSystem)}
          </div>
        </aside>

        <section className="flex-1 min-w-0 flex flex-col bg-[#0d0d13] overflow-hidden">
          <div className="h-9 shrink-0 grid grid-cols-2 border-b border-zinc-800 bg-[#14141d]">
            <div className="flex items-center gap-2 px-3 border-r border-zinc-800">
              <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold shrink-0">Server</label>
              <select value={selectedServer} onChange={(e) => setSelectedServer(e.target.value)} className="flex-1 min-w-0 bg-transparent text-[12px] text-zinc-100 focus:outline-none cursor-pointer">
                {servers.map(s => <option key={s.id} value={s.id} className="bg-zinc-900 text-white">{s.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3">
              <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold shrink-0">Language</label>
              <select value={selectedLanguage} onChange={(e) => handleLanguageChange(e.target.value)} className="flex-1 min-w-0 bg-transparent text-[12px] text-zinc-100 focus:outline-none cursor-pointer">
                {languages.map(l => <option key={l.id} value={l.id} className="bg-zinc-900 text-white">{l.name}</option>)}
              </select>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <Editor height="100%" language={selectedLanguage} theme="vs-dark" value={code} onChange={handleCodeChange} options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, automaticLayout: true, wordWrap: 'on', tabSize: 4, padding: { top: 10 } }} />
          </div>
        </section>

        <aside className="w-[360px] lg:w-[420px] shrink-0 flex flex-col bg-[#111118] border-l border-zinc-800 overflow-hidden">
          <div className="h-9 shrink-0 flex items-center justify-between px-2.5 border-b border-zinc-800 bg-[#14141d]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Output</span>
            <button type="button" onClick={handleRun} disabled={isRunning} className="flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-[11px] font-bold text-white disabled:opacity-50 cursor-pointer">
              <Play className="w-3 h-3" />
              {isRunning ? 'Executing...' : 'Execute Program'}
            </button>
          </div>

          {execState && (
            <div className={`px-3 py-2 border-b border-zinc-800 flex items-center gap-2 text-[11px] font-semibold ${execState.ok ? 'bg-emerald-950/40 text-emerald-300' : 'bg-rose-950/50 text-rose-300'}`}>
              {execState.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
              <span>{execState.message}</span>
            </div>
          )}

          {obsSavedMsg && (
            <div className="px-3 py-1.5 border-b border-zinc-800 bg-violet-950/40 text-violet-300 text-[10px] font-semibold flex items-center justify-between">
              <span>{obsSavedMsg}</span>
              <Link href="/user/tasks" className="underline hover:text-white">Open Tasks</Link>
            </div>
          )}

          <div className="p-2.5 border-b border-zinc-800 space-y-1.5 shrink-0">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Input (stdin)</label>
              <span className="text-[10px] text-zinc-500">Enter before Execute</span>
            </div>
            <textarea
              rows={4}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              placeholder={"Enter multiline input here, e.g.\n3\n10\n5\n8"}
              className="w-full resize-none bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-[12px] font-mono text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-violet-500/60"
            />
          </div>

          <div className="flex-1 min-h-0 flex flex-col p-2.5 space-y-1.5 overflow-hidden">
            <div className="flex items-center justify-between shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Terminal / Output</span>
              <div className="flex items-center gap-2">
                {lastExecMeta && <span className="text-[10px] font-mono text-zinc-500">exit {lastExecMeta.exitCode} • {lastExecMeta.time}</span>}
                <button type="button" onClick={() => { setTerminalLines([]); setExecState(null); setObsSavedMsg(null); setLastExecMeta(null); }} className="text-zinc-500 hover:text-zinc-200 p-0.5 cursor-pointer" title="Clear terminal">
                  <Eraser className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto rounded-lg bg-zinc-950 border border-zinc-800 p-3 font-mono text-[12px] whitespace-pre-wrap break-words">
              {terminalLines.length === 0 && !isRunning && (
                <span className="text-zinc-600">Enter any required input above and click Execute Program.</span>
              )}
              {terminalLines.map((line, idx) => {
                if (line.type === 'errHeader') return <div key={idx} className="text-rose-300 font-bold mb-1">{line.text}</div>;
                if (line.type === 'err') return <div key={idx} className="text-rose-400">{line.text}</div>;
                return <div key={idx} className="text-emerald-300">{line.text}</div>;
              })}
              {isRunning && <div className="text-zinc-500 mt-1">Executing program...</div>}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </aside>
      </div>

      {isInfoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#14141d] border border-zinc-700 p-5 space-y-4 text-[12px]">
            <div className="flex items-start justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">{taskInfo ? `Exp ${taskInfo.experimentNumber}: ${taskInfo.title}` : 'Task Information'}</h3>
                {taskInfo?.subject && <p className="text-[11px] text-violet-300 mt-0.5">{taskInfo.subject} • Max Marks: {taskInfo.maxMarks}</p>}
              </div>
              <button type="button" onClick={() => setIsInfoOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {taskInfo ? (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Aim</p>
                  <p className="text-zinc-200 leading-relaxed bg-zinc-950 border border-zinc-800 rounded-lg p-2.5">{taskInfo.aim || taskInfo.description || 'Not specified.'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Instructions</p>
                  <p className="text-zinc-200 leading-relaxed bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 whitespace-pre-wrap">{taskInfo.instructions || 'No additional instructions provided.'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Faculty Observation / Feedback</p>
                  <p className="text-zinc-200 leading-relaxed bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 whitespace-pre-wrap">{taskInfo.observation?.facultyRemarks || taskInfo.observation?.feedback || 'No faculty observation yet.'}</p>
                </div>
              </div>
            ) : (
              <p className="text-zinc-400 py-4 text-center">No specific task is attached. Open Codespace from a lab task to view its aim, instructions, and faculty observation here.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CodeSpacePage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-[#0e0e14] text-zinc-400 text-xs">Loading Codespace...</div>}>
      <CodeSpaceInner />
    </Suspense>
  );
}
