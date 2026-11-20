import fs from 'fs';
import path from 'path';

const CONFIG_FILE = path.join(process.cwd(), 'prisma', 'customization_store.json');

const DEFAULT_CONFIG = {
  selectedSections: ['I-CSE-A', 'II-CSE-A', 'III-CSE-A', 'IV-CSE-A', 'I-IT-B', 'II-CSM-A', 'I-CAD-A'],
  videoTraining: {
    enabled: true,
    title: "Full Stack Web Architecture & Systems Masterclass",
    youtubeUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8",
    youtubeId: "bMknfKXIFA8",
    instructions: "Mandatory Academic Video Training: Watch the complete video lecture first. Once completed, acknowledge completion to unlock your section's technical assessment questions.",
    durationMinutes: 15,
    minWatchSeconds: 30,
    questions: [
      {
        id: "q-1",
        question: "What is the primary role of React Server Components (RSC) in Next.js?",
        options: [
          "To render components on the client browser using WebSockets",
          "To render UI exclusively on the server, reducing client-side bundle size and executing zero-client JS",
          "To replace REST APIs completely with GraphQL schemas",
          "To store session data in browser local storage"
        ],
        correctOption: 1,
        points: 5
      },
      {
        id: "q-2",
        question: "How does the distributed consensus algorithm Raft achieve fault tolerance in modern cloud infrastructure?",
        options: [
          "By using leader election, log replication, and committed entry quorum majority across cluster nodes",
          "By encrypting all network packets with 512-bit RSA keys",
          "By round-robin polling of static IP tables",
          "By duplicating data across all client machines"
        ],
        correctOption: 0,
        points: 5
      },
      {
        id: "q-3",
        question: "Which HTTP status code signifies that a client lacks proper authorization credentials to access a restricted resource?",
        options: [
          "200 OK",
          "401 Unauthorized / 403 Forbidden",
          "404 Not Found",
          "500 Internal Server Error"
        ],
        correctOption: 1,
        points: 5
      }
    ]
  },
  codespace: {
    executionTimeoutSec: 10,
    defaultLanguageId: "python",
    defaultServerId: "default",
    allowStudentCustomStdin: true,
    enableAiAssistance: true
  },
  evaluationRubric: {
    totalMarks: 40,
    categories: [
      { id: 'cat_logic', key: 'logic', name: 'Algorithm / Logic', maxMarks: 10 },
      { id: 'cat_execution', key: 'execution', name: 'Program Execution', maxMarks: 10 },
      { id: 'cat_output', key: 'output', name: 'Output / Accuracy', maxMarks: 10 },
      { id: 'cat_quality', key: 'quality', name: 'Code Quality', maxMarks: 10 }
    ]
  },
  modulesEnabled: {
    tasks: true,
    codespace: true,
    codearena: true,
    assessments: true,
    leaderboard: true,
    lsrw: true,
    practice: true,
    typingTest: true,
    courses: true,
    visualizer: true,
    pairProgramming: true,
    blogs: true
  },
  lastUpdated: new Date().toISOString()
};

export function extractYoutubeId(url) {
  if (!url) return '';
  const clean = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;
  
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = clean.match(regExp);
  return (match && match[2].length === 11) ? match[2] : clean;
}

export function getCustomizationConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading customization config file:', err);
  }
  return DEFAULT_CONFIG;
}

export function saveCustomizationConfig(newConfig) {
  try {
    const existing = getCustomizationConfig();
    const merged = {
      ...existing,
      ...newConfig,
      lastUpdated: new Date().toISOString()
    };
    if (merged.videoTraining?.youtubeUrl) {
      merged.videoTraining.youtubeId = extractYoutubeId(merged.videoTraining.youtubeUrl);
    }
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2), 'utf8');
    return merged;
  } catch (err) {
    console.error('Error saving customization config file:', err);
    throw err;
  }
}
