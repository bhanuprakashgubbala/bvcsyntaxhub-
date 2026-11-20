const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const targetPath = path.join(__dirname, '../src/app/user/codespace/page.js');
let code = fs.readFileSync(targetPath, 'utf8');

console.log('Original length:', code.length);

// 1. Ensure all required Lucide icons are imported
const requiredIcons = [
  'GitBranch',
  'GitCommit',
  'Bug',
  'Boxes',
  'GitCompare',
  'Menu',
  'ExternalLink',
  'Share2',
  'HelpCircle',
  'Settings',
  'Eye',
  'EyeOff',
  'Filter',
  'CheckSquare'
];

requiredIcons.forEach(icon => {
  if (!code.includes(icon)) {
    code = code.replace("FileCheck,", `FileCheck,\n  ${icon},`);
  }
});

// 2. Add IDE State Variables inside CodespaceContent
const stateAnchor = "const [activeActivity, setActiveActivity] = useState('explorer'); // 'explorer' | 'problem' | 'ai' | 'terminal' | 'settings'";
if (!code.includes('editorTheme')) {
  const newIdeStates = `const [activeActivity, setActiveActivity] = useState('explorer'); // 'explorer' | 'search' | 'git' | 'debug' | 'antigravity' | 'extensions' | 'problem'
  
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
  });`;
  code = code.replace(stateAnchor, newIdeStates);
}

// 3. Add IDE Helper Functions and Global Click Listeners
const helperAnchor = "const activeServerConfig = compilerServers.find(s => s.id === compilerEngine) || compilerServers[0] || COMPILER_SERVERS[0];";
if (!code.includes('searchInFileSystem')) {
  const newHelpers = `// Search recursively in File System
  const searchInFileSystem = (nodes, query, caseSensitive = false) => {
    if (!query || !query.trim()) return [];
    const results = [];
    const searchNode = (node) => {
      if (node.type === 'file' && node.code) {
        const lines = node.code.split('\\n');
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

  const activeServerConfig = compilerServers.find(s => s.id === compilerEngine) || compilerServers[0] || COMPILER_SERVERS[0];`;
  code = code.replace(helperAnchor, newHelpers);
}

// Validate syntax
try {
  parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Stage A: States and Helpers valid.');
} catch (err) {
  console.error('✗ Stage A Parse Error:', err.message);
  process.exit(1);
}

fs.writeFileSync(targetPath, code);
console.log('Stage A applied successfully.');
