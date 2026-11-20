'use client';

import { useState, useEffect } from 'react';
import { 
  Sliders, 
  Video, 
  CheckSquare, 
  Square, 
  Sparkles, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Save, 
  RefreshCw, 
  Terminal, 
  BookOpen, 
  Layers, 
  Eye, 
  FileText,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Code2,
  Users,
  Target,
  Swords,
  Keyboard,
  Headphones,
  Mic,
  Edit3,
  Award,
  X,
  Lock,
  Key,
  Flame,
  Check,
  HelpCircle,
  Clock,
  Laptop,
  Building2
} from 'lucide-react';
import { Youtube } from "@/components/YoutubeIcon";

export default function HodCustomizationPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);
  const [saveError, setSaveError] = useState(null);

  // Active Tab: 
  // 'practice' | 'codearena' | 'visualizer' | 'typing' | 'courses' | 'languages' | 'lsrw' | 'video' | 'codespace'
  const [activeTab, setActiveTab] = useState('practice');

  // Available Branches and Sections
  const [availableBranches, setAvailableBranches] = useState([
    { code: 'ALL', name: 'All College Branches' },
    { code: 'CSE', name: 'Computer Science & Engineering' },
    { code: 'IT', name: 'Information Technology' },
    { code: 'CSM', name: 'CSE - Artificial Intelligence & ML' },
    { code: 'CAD', name: 'CSE - Data Science' },
    { code: 'ECE', name: 'Electronics & Communication Engineering' },
    { code: 'EEE', name: 'Electrical & Electronics Engineering' },
    { code: 'MECH', name: 'Mechanical Engineering' },
    { code: 'CIVIL', name: 'Civil Engineering' }
  ]);
  const [availableSections, setAvailableSections] = useState([]);
  const [selectedGlobalSections, setSelectedGlobalSections] = useState([]);

  // Full Store state for the 7 modules
  const [learningStore, setLearningStore] = useState(null);

  // Profile modal state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [hodProfile, setHodProfile] = useState({
    email: 'bsnmurthy@bvcgroup.in',
    currentPassword: '',
    newEmail: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  // AI Quiz Generation State
  const [generatingQuiz, setGeneratingQuiz] = useState(false);

  // Practice Categories Management
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCustomCategoryMode, setIsCustomCategoryMode] = useState(false);

  // Active Practice Activity Form
  const [practiceForm, setPracticeForm] = useState({
    id: null,
    title: '',
    category: 'Data Structures',
    subtitle: '3 Challenges Available',
    iconType: 'Database',
    youtubeUrl: '',
    description: '',
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true,
    questions: [
      {
        id: 'q1',
        q: '',
        options: ['', '', '', ''],
        correct: 0,
        explanation: ''
      }
    ]
  });
  const [showPracticeForm, setShowPracticeForm] = useState(false);

  // Active Code Arena Problem Form
  const [problemForm, setProblemForm] = useState({
    id: null,
    title: '',
    category: 'Algorithms',
    difficulty: 'Easy',
    points: 10,
    description: '',
    constraints: '',
    inputFormat: '',
    outputFormat: '',
    sampleTestCases: [
      { input: '', expected: '', isHidden: false }
    ],
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true
  });
  const [showProblemForm, setShowProblemForm] = useState(false);

  // Active Visualizer Technique Form
  const [techniqueForm, setTechniqueForm] = useState({
    id: null,
    name: '',
    category: 'Sorting',
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    description: '',
    youtubeUrl: '',
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true
  });
  const [showTechniqueForm, setShowTechniqueForm] = useState(false);

  // Active Typing Test Form
  const [typingForm, setTypingForm] = useState({
    id: null,
    title: '',
    language: 'Python',
    difficulty: 'Medium',
    duration: 60,
    passage: '',
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true
  });
  const [showTypingForm, setShowTypingForm] = useState(false);

  // Active Course Form with Unlimited Lectures
  const [courseForm, setCourseForm] = useState({
    id: null,
    title: '',
    instructor: 'BVCEC Expert Faculty',
    duration: '4h 30m',
    level: 'Intermediate',
    category: 'Computer Science',
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true,
    lessons: [
      {
        id: 1,
        title: 'Lecture 1: Fundamental Concepts & Architecture',
        duration: '20 mins',
        youtubeUrl: '',
        notes: ''
      }
    ]
  });
  const [showCourseForm, setShowCourseForm] = useState(false);

  // Active Programming Language Form
  const [langForm, setLangForm] = useState({
    id: null,
    name: '',
    version: 'Latest',
    fileExtension: '',
    description: '',
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true
  });
  const [showLangForm, setShowLangForm] = useState(false);

  // Active LSRW Activity Form
  const [lsrwSubTab, setLsrwSubTab] = useState('listening'); // 'listening' | 'speaking' | 'reading' | 'writing' | 'submissions'
  const [lsrwForm, setLsrwForm] = useState({
    id: null,
    type: 'listening',
    title: '',
    audioUrl: '',
    youtubeUrl: '',
    passage: '',
    prompt: '',
    instructions: '',
    wordLimit: 250,
    timeLimitSec: 60,
    questions: [
      { id: 1, q: '', options: ['', '', '', ''], correct: 0 }
    ],
    targetBranches: ['ALL'],
    targetSections: ['ALL'],
    isPublished: true
  });
  const [showLsrwForm, setShowLsrwForm] = useState(false);

  // Load all data
  const [rubricForm, setRubricForm] = useState({
    totalMarks: 40,
    categories: [
      { id: 'cat_logic', key: 'logic', name: 'Algorithm / Logic', maxMarks: 10 },
      { id: 'cat_execution', key: 'execution', name: 'Program Execution', maxMarks: 10 },
      { id: 'cat_output', key: 'output', name: 'Output / Accuracy', maxMarks: 10 },
      { id: 'cat_quality', key: 'quality', name: 'Code Quality', maxMarks: 10 }
    ]
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [hubRes, profRes, rubricRes] = await Promise.all([
        fetch('/api/hod/learning-hub'),
        fetch('/api/hod/profile'),
        fetch('/api/faculty/rubric').catch(() => null)
      ]);

      const hubJson = await hubRes.json();
      const profJson = await profRes.json();
      if (rubricRes) {
        const rubricJson = await rubricRes.json().catch(() => ({}));
        if (rubricJson.success && rubricJson.rubric?.categories) {
          setRubricForm(rubricJson.rubric);
        }
      }

      if (hubJson.success) {
        setLearningStore(hubJson.store);
        if (hubJson.availableBranches) setAvailableBranches(hubJson.availableBranches);
        if (hubJson.availableSections) setAvailableSections(hubJson.availableSections);
      }

      if (profJson.success && profJson.user) {
        setHodProfile(prev => ({
          ...prev,
          email: profJson.user.email,
          newEmail: profJson.user.email
        }));
      }
    } catch (err) {
      console.error('Error loading customization:', err);
      setSaveError('Failed to load learning hub data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveRubric = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch('/api/faculty/rubric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rubricForm)
      });
      const json = await res.json();
      if (json.success) {
        setSaveSuccess('4-Category Assessment Rubric successfully saved and dynamically synced across faculty grading & student reports!');
        setTimeout(() => setSaveSuccess(null), 3500);
      } else {
        setSaveError(json.error || 'Failed to save assessment rubric');
      }
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Post action to /api/hod/learning-hub
  const executeAction = async (action, item = null, id = null) => {
    try {
      setSaving(true);
      setSaveError(null);
      setSaveSuccess(null);

      const res = await fetch('/api/hod/learning-hub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, item, id })
      });

      const json = await res.json();
      if (json.success) {
        setSaveSuccess(json.message || 'Updated successfully!');
        if (json.store) setLearningStore(json.store);
        setTimeout(() => setSaveSuccess(null), 3500);
        return true;
      } else {
        setSaveError(json.error || 'Operation failed.');
        return false;
      }
    } catch (err) {
      setSaveError('Network error: ' + err.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Save new practice category
  const handleSaveNewCategory = async (e) => {
    if (e) e.preventDefault();
    const clean = newCategoryName.trim();
    if (!clean) {
      alert('Please enter a category name.');
      return;
    }
    const ok = await executeAction('save_practice_category', { category: clean });
    if (ok) {
      setNewCategoryName('');
      setShowAddCategoryModal(false);
      setPracticeForm(prev => ({ ...prev, category: clean }));
      setIsCustomCategoryMode(false);
    }
  };

  // Profile credentials update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);

    if (hodProfile.newPassword && hodProfile.newPassword !== hodProfile.confirmPassword) {
      setProfileMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      setProfileSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/hod/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newEmail: hodProfile.newEmail,
          newPassword: hodProfile.newPassword,
          currentPassword: hodProfile.currentPassword
        })
      });

      const json = await res.json();
      if (json.success) {
        setProfileMsg({ type: 'success', text: 'HOD credentials updated successfully!' });
        setHodProfile(prev => ({
          ...prev,
          email: json.user?.email || prev.newEmail,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        setTimeout(() => {
          setShowProfileModal(false);
          setProfileMsg(null);
        }, 1500);
      } else {
        setProfileMsg({ type: 'error', text: json.error || 'Failed to update credentials.' });
      }
    } catch (err) {
      setProfileMsg({ type: 'error', text: 'Network error: ' + err.message });
    } finally {
      setProfileSaving(false);
    }
  };

  // AI Quiz Generator handler
  const handleGenerateQuiz = async (youtubeUrl, topic, targetQuestionsCount = 3) => {
    if (!youtubeUrl) {
      alert('Please enter a valid YouTube Video URL first.');
      return;
    }
    setGeneratingQuiz(true);
    try {
      const res = await fetch('/api/hod/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtubeUrl, numQuestions: targetQuestionsCount, topic })
      });
      const data = await res.json();
      if (data.success && data.questions?.length) {
        setPracticeForm(prev => ({
          ...prev,
          title: prev.title || data.videoTitle || 'Technical Masterclass Practice Drill',
          questions: data.questions
        }));
        alert(`Success! Generated ${data.questions.length} MCQs directly from video lecture.`);
      } else {
        alert(data.error || 'Could not auto-generate quiz.');
      }
    } catch (err) {
      alert('Error connecting to quiz generation engine: ' + err.message);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  // Helper for section checkboxes
  const toggleSectionInList = (list, sectionName) => {
    if (sectionName === 'ALL') {
      return ['ALL'];
    }
    const filtered = list.filter(s => s !== 'ALL');
    if (filtered.includes(sectionName)) {
      const res = filtered.filter(s => s !== sectionName);
      return res.length === 0 ? ['ALL'] : res;
    } else {
      return [...filtered, sectionName];
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="w-8 h-8 text-violet-500 animate-spin" />
        <p className="text-sm font-medium text-zinc-400">Loading HOD Customization Console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto">
      {/* Top Banner with Profile & Stats */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-950/70 via-zinc-900 to-indigo-950/50 border border-violet-500/20 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
                BVCEC Autonomous • Central HOD Management System
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Curriculum Customization & Practice Hub Console
            </h1>
            <p className="text-sm text-zinc-300 max-w-3xl leading-relaxed">
              Centrally manage Code Arena algorithmic problems, Practice Arena video drills, DSA Algorithm Visualizers, Typing tests, Unlimited Course Lectures, Programming Languages, and LSRW training for all engineering branches and sections.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-violet-500/50 text-sm font-semibold transition-all shadow-md group"
            >
              <Key className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>HOD Credentials</span>
            </button>
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-lg shadow-violet-600/30"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Content</span>
            </button>
          </div>
        </div>

        {/* Global Alert Messages */}
        {saveSuccess && (
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-400 text-sm animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}
        {saveError && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-rose-400 text-sm animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}
      </div>

      {/* Target Branches & Sections Reference Panel */}
      <div className="bg-zinc-900/90 rounded-2xl border border-zinc-800 p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-zinc-200 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-400" />
              College Branches & Academic Sections Managed ({availableBranches.length - 1} Departments, {availableSections.length - 1} Sections)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Activities created here can be assigned to all departments or targeted to specific branches (CSE, IT, CSM, CAD, etc.) and sections (I-CSE-A, II-CSE-A, etc.).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 border border-zinc-700">
              Department: Computer Science & Engineering
            </span>
          </div>
        </div>
      </div>

      {/* Main 7 Module Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('practice')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'practice'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Practice Arena (Video Drills)</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.practiceArena?.activities?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('codearena')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'codearena'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Swords className="w-4 h-4" />
          <span>Code Arena Problems</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.codeArena?.problems?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('visualizer')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'visualizer'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>DSA Algorithm Visualizer</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.visualizerTechniques?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('typing')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'typing'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>Typing Test Speed Arena</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.typingTests?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'courses'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Courses & Unlimited Lectures</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.courses?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('languages')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'languages'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>Programming Languages</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md">
            {learningStore?.programmingLanguages?.length || 0}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('lsrw')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'lsrw'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Headphones className="w-4 h-4" />
          <span>LSRW Language Lab</span>
        </button>

        <button
          onClick={() => setActiveTab('rubric')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
            activeTab === 'rubric'
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/30'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Award className="w-4 h-4 text-amber-400" />
          <span>4-Category Marking Rubric</span>
          <span className="text-xs px-1.5 py-0.2 bg-black/30 rounded-md font-mono text-amber-300">
            {rubricForm.totalMarks || 40} M
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. PRACTICE ARENA (VIDEO-BASED DRILLS & MCQS)                             */}
      {/* ========================================================================= */}
      {activeTab === 'practice' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-violet-400" />
                Practice Arena Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Configure topic drills with YouTube lecture guides and 3–7 multiple-choice drill questions with automatic grading.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setNewCategoryName('');
                  setShowAddCategoryModal(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-all shadow-sm shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-violet-400" />
                <span>Add New Category</span>
              </button>
              <button
                onClick={() => {
                  setPracticeForm({
                    id: null,
                    title: '',
                    category: learningStore?.practiceArena?.categories?.[0] || 'Data Structures',
                    subtitle: '3 Challenges Available',
                    iconType: 'Database',
                    youtubeUrl: '',
                    description: '',
                    targetBranches: ['ALL'],
                    targetSections: ['ALL'],
                    isPublished: true,
                    questions: [
                      { id: 'q1', q: '', options: ['', '', '', ''], correct: 0, explanation: '' }
                    ]
                  });
                  setIsCustomCategoryMode(false);
                  setShowPracticeForm(true);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Practice Drill</span>
              </button>
            </div>
          </div>

          {/* Practice Categories Bar */}
          <div className="bg-zinc-900/40 rounded-xl border border-zinc-800/80 p-3.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 mr-1 font-mono">
              <Layers className="w-3.5 h-3.5 text-violet-400" />
              Practice Categories:
            </span>
            {(learningStore?.practiceArena?.categories || [
              "Data Structures",
              "Algorithms",
              "Algorithm Analysis and Complexity",
              "System Design",
              "Cyber Security"
            ]).map(cat => (
              <span
                key={cat}
                className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-300"
              >
                {cat}
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                setNewCategoryName('');
                setShowAddCategoryModal(true);
              }}
              className="text-xs px-2.5 py-1 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 border border-violet-500/30 font-semibold flex items-center gap-1 transition-all"
            >
              <Plus className="w-3 h-3" />
              <span>Add Category</span>
            </button>
          </div>

          {/* Form Modal / Inline Box */}
          {showPracticeForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {practiceForm.id ? 'Edit Practice Drill' : 'Create New Practice Arena Drill'}
                </h3>
                <button
                  onClick={() => setShowPracticeForm(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Drill Title</label>
                  <input
                    type="text"
                    value={practiceForm.title}
                    onChange={e => setPracticeForm({ ...practiceForm, title: e.target.value })}
                    placeholder="e.g., Data Structures Masterclass"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-300">Category</label>
                    <button
                      type="button"
                      onClick={() => setIsCustomCategoryMode(!isCustomCategoryMode)}
                      className="text-[11px] text-violet-400 hover:text-violet-300 font-semibold"
                    >
                      {isCustomCategoryMode ? 'Select Existing' : '+ Add New Category'}
                    </button>
                  </div>
                  {isCustomCategoryMode ? (
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        value={practiceForm.category}
                        onChange={e => setPracticeForm({ ...practiceForm, category: e.target.value })}
                        placeholder="Type new category name..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-violet-500 text-white text-sm focus:outline-none"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <select
                      value={practiceForm.category}
                      onChange={e => {
                        if (e.target.value === '__add_new__') {
                          setIsCustomCategoryMode(true);
                          setPracticeForm({ ...practiceForm, category: '' });
                        } else {
                          setPracticeForm({ ...practiceForm, category: e.target.value });
                        }
                      }}
                      className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                    >
                      {(learningStore?.practiceArena?.categories || [
                        "Data Structures",
                        "Algorithms",
                        "Algorithm Analysis and Complexity",
                        "System Design",
                        "Cyber Security"
                      ]).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="__add_new__">+ Add New Category...</option>
                    </select>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                    <span>YouTube Video Guide URL (for &quot;Watch Video Guide&quot; Button)</span>
                    <span className="text-xs text-zinc-500">Full URL or 11-char Video ID</span>
                  </label>
                  <div className="flex gap-2 mt-1.5">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Youtube className="w-4 h-4 text-red-500" />
                      </div>
                      <input
                        type="text"
                        value={practiceForm.youtubeUrl}
                        onChange={e => setPracticeForm({ ...practiceForm, youtubeUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=RBSGKlAvoiM"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={generatingQuiz}
                      onClick={() => handleGenerateQuiz(practiceForm.youtubeUrl, practiceForm.title || practiceForm.category, 3)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shrink-0"
                    >
                      {generatingQuiz ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      <span>Auto-Generate MCQs with AI</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Brief Overview / Instructions</label>
                  <textarea
                    rows={2}
                    value={practiceForm.description}
                    onChange={e => setPracticeForm({ ...practiceForm, description: e.target.value })}
                    placeholder="Brief description of skills tested in this practice drill..."
                    className="w-full mt-1.5 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Target Branches Selection */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="text-xs font-bold text-zinc-300">Target College Branches</label>
                <div className="flex flex-wrap gap-2">
                  {availableBranches.map(b => {
                    const isSelected = practiceForm.targetBranches.includes(b.code);
                    return (
                      <button
                        key={b.code}
                        type="button"
                        onClick={() => {
                          const updated = toggleSectionInList(practiceForm.targetBranches, b.code);
                          setPracticeForm({ ...practiceForm, targetBranches: updated });
                        }}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all ${
                          isSelected
                            ? 'bg-violet-600/30 border-violet-500 text-violet-200'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        {b.name} ({b.code})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Questions Builder */}
              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Practice Drill Questions ({practiceForm.questions.length})</span>
                    <span className="text-xs font-normal text-zinc-400">(Students see 3–7 MCQs from this video)</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      if (practiceForm.questions.length >= 7) {
                        alert('Maximum 7 questions allowed per drill.');
                        return;
                      }
                      setPracticeForm(prev => ({
                        ...prev,
                        questions: [
                          ...prev.questions,
                          {
                            id: `q${prev.questions.length + 1}`,
                            q: '',
                            options: ['', '', '', ''],
                            correct: 0,
                            explanation: ''
                          }
                        ]
                      }));
                    }}
                    className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-violet-300 border border-violet-500/30 font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Question</span>
                  </button>
                </div>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                  {practiceForm.questions.map((qItem, qIdx) => (
                    <div key={qItem.id || qIdx} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-violet-400">Question #{qIdx + 1}</span>
                        {practiceForm.questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPracticeForm(prev => ({
                                ...prev,
                                questions: prev.questions.filter((_, idx) => idx !== qIdx)
                              }));
                            }}
                            className="text-xs text-rose-400 hover:text-rose-300"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={qItem.q}
                        onChange={e => {
                          const updated = [...practiceForm.questions];
                          updated[qIdx].q = e.target.value;
                          setPracticeForm({ ...practiceForm, questions: updated });
                        }}
                        placeholder="Enter the question text..."
                        className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {qItem.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`correct-${qIdx}`}
                              checked={qItem.correct === oIdx}
                              onChange={() => {
                                const updated = [...practiceForm.questions];
                                updated[qIdx].correct = oIdx;
                                setPracticeForm({ ...practiceForm, questions: updated });
                              }}
                              className="accent-violet-600"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={e => {
                                const updated = [...practiceForm.questions];
                                updated[qIdx].options[oIdx] = e.target.value;
                                setPracticeForm({ ...practiceForm, questions: updated });
                              }}
                              placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                              className={`w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border text-xs focus:outline-none ${
                                qItem.correct === oIdx ? 'border-emerald-500 text-emerald-300' : 'border-zinc-800 text-white'
                              }`}
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={qItem.explanation || ''}
                        onChange={e => {
                          const updated = [...practiceForm.questions];
                          updated[qIdx].explanation = e.target.value;
                          setPracticeForm({ ...practiceForm, questions: updated });
                        }}
                        placeholder="Explanation for the correct answer..."
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-zinc-300 text-xs focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowPracticeForm(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (!practiceForm.title || !practiceForm.youtubeUrl) {
                      alert('Please provide drill title and YouTube video URL.');
                      return;
                    }
                    const ok = await executeAction('save_practice', practiceForm);
                    if (ok) setShowPracticeForm(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Practice Drill</span>
                </button>
              </div>
            </div>
          )}

          {/* Existing Practice Drills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(learningStore?.practiceArena?.activities || []).map(act => (
              <div
                key={act.id}
                className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 flex flex-col justify-between hover:border-violet-500/50 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      {act.category}
                    </span>
                    <button
                      onClick={() => executeAction('toggle_practice', null, act.id)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        act.isPublished !== false ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {act.isPublished !== false ? 'Published' : 'Draft'}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-violet-300 transition-colors">
                    {act.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                    {act.description || `${act.questions?.length || 0} drill questions loaded.`}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <a
                      href={act.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-lg"
                    >
                      <Youtube className="w-3.5 h-3.5 text-red-500" />
                      <span>Watch Guide</span>
                    </a>
                    <span className="text-xs text-zinc-500">
                      • {act.questions?.length || 0} MCQs
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-800/80">
                  <button
                    onClick={() => {
                      setPracticeForm({ ...act });
                      setShowPracticeForm(true);
                    }}
                    className="text-xs font-semibold text-violet-400 hover:text-violet-300"
                  >
                    Edit Activity
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${act.title}"?`)) {
                        executeAction('delete_practice', null, act.id);
                      }
                    }}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CODE ARENA PROBLEM SOLVING MODULE                                      */}
      {/* ========================================================================= */}
      {activeTab === 'codearena' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Swords className="w-5 h-5 text-violet-400" />
                Code Arena Problem Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Add, organize, and publish algorithmic challenges across Algorithms, Data Structures, Complexity, and Fundamentals.
              </p>
            </div>
            <button
              onClick={() => {
                setProblemForm({
                  id: null,
                  title: '',
                  category: 'Algorithms',
                  difficulty: 'Easy',
                  points: 10,
                  description: '',
                  constraints: '',
                  inputFormat: '',
                  outputFormat: '',
                  sampleTestCases: [
                    { input: '', expected: '', isHidden: false }
                  ],
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true
                });
                setShowProblemForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Problem</span>
            </button>
          </div>

          {/* Problem Form Box */}
          {showProblemForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-violet-400" />
                  {problemForm.id ? 'Edit Algorithmic Problem' : 'Create New Code Arena Problem'}
                </h3>
                <button
                  onClick={() => setShowProblemForm(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Problem Name</label>
                  <input
                    type="text"
                    value={problemForm.title}
                    onChange={e => setProblemForm({ ...problemForm, title: e.target.value })}
                    placeholder="e.g., Two Sum"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300">Difficulty</label>
                  <select
                    value={problemForm.difficulty}
                    onChange={e => {
                      const diff = e.target.value;
                      const pts = diff === 'Easy' ? 10 : diff === 'Medium' ? 20 : 40;
                      setProblemForm({ ...problemForm, difficulty: diff, points: pts });
                    }}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  >
                    <option value="Easy">Easy (10 pts)</option>
                    <option value="Medium">Medium (20 pts)</option>
                    <option value="Hard">Hard (40 pts)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300">Category</label>
                  <select
                    value={problemForm.category}
                    onChange={e => setProblemForm({ ...problemForm, category: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  >
                    <option value="Algorithms">Algorithms</option>
                    <option value="Data Structures">Data Structures</option>
                    <option value="Algorithm Analysis and Complexity">Algorithm Analysis and Complexity</option>
                    <option value="Programming Fundamentals">Programming Fundamentals</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Points Awarded</label>
                  <input
                    type="number"
                    value={problemForm.points}
                    onChange={e => setProblemForm({ ...problemForm, points: parseInt(e.target.value, 10) || 10 })}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-zinc-300">Problem Description</label>
                  <textarea
                    rows={4}
                    value={problemForm.description}
                    onChange={e => setProblemForm({ ...problemForm, description: e.target.value })}
                    placeholder="Given an array of integers nums and an integer target..."
                    className="w-full mt-1.5 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300">Constraints</label>
                  <textarea
                    rows={2}
                    value={problemForm.constraints}
                    onChange={e => setProblemForm({ ...problemForm, constraints: e.target.value })}
                    placeholder="2 <= nums.length <= 10^4"
                    className="w-full mt-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300">Input Format</label>
                  <textarea
                    rows={2}
                    value={problemForm.inputFormat}
                    onChange={e => setProblemForm({ ...problemForm, inputFormat: e.target.value })}
                    placeholder="First line n, second line array"
                    className="w-full mt-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300">Output Format</label>
                  <textarea
                    rows={2}
                    value={problemForm.outputFormat}
                    onChange={e => setProblemForm({ ...problemForm, outputFormat: e.target.value })}
                    placeholder="Indices i j"
                    className="w-full mt-1.5 px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Target Branches */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="text-xs font-bold text-zinc-300">Target College Branches</label>
                <div className="flex flex-wrap gap-2">
                  {availableBranches.map(b => {
                    const isSelected = problemForm.targetBranches.includes(b.code);
                    return (
                      <button
                        key={b.code}
                        type="button"
                        onClick={() => {
                          const updated = toggleSectionInList(problemForm.targetBranches, b.code);
                          setProblemForm({ ...problemForm, targetBranches: updated });
                        }}
                        className={`text-xs px-3 py-1 rounded-lg border font-semibold ${
                          isSelected ? 'bg-violet-600/30 border-violet-500 text-violet-200' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {b.name} ({b.code})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sample Test Cases Builder */}
              <div className="space-y-3 pt-3 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">Sample & Evaluation Test Cases</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setProblemForm(prev => ({
                        ...prev,
                        sampleTestCases: [...prev.sampleTestCases, { input: '', expected: '', isHidden: false }]
                      }));
                    }}
                    className="text-xs px-2.5 py-1 rounded bg-zinc-800 text-violet-300 border border-violet-500/30 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Test Case
                  </button>
                </div>

                <div className="space-y-2">
                  {problemForm.sampleTestCases.map((tc, tcIdx) => (
                    <div key={tcIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-zinc-950 rounded-xl border border-zinc-800 items-center">
                      <div>
                        <label className="text-[10px] text-zinc-500">STDIN Input</label>
                        <input
                          type="text"
                          value={tc.input}
                          onChange={e => {
                            const updated = [...problemForm.sampleTestCases];
                            updated[tcIdx].input = e.target.value;
                            setProblemForm({ ...problemForm, sampleTestCases: updated });
                          }}
                          placeholder="e.g., 4\n2 7 11 15\n9"
                          className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500">Expected Output</label>
                        <input
                          type="text"
                          value={tc.expected}
                          onChange={e => {
                            const updated = [...problemForm.sampleTestCases];
                            updated[tcIdx].expected = e.target.value;
                            setProblemForm({ ...problemForm, sampleTestCases: updated });
                          }}
                          placeholder="e.g., 0 1"
                          className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-white"
                        />
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0">
                        <label className="flex items-center gap-1.5 text-xs text-zinc-400">
                          <input
                            type="checkbox"
                            checked={tc.isHidden}
                            onChange={e => {
                              const updated = [...problemForm.sampleTestCases];
                              updated[tcIdx].isHidden = e.target.checked;
                              setProblemForm({ ...problemForm, sampleTestCases: updated });
                            }}
                            className="accent-violet-600"
                          />
                          Hidden
                        </label>
                        {problemForm.sampleTestCases.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setProblemForm(prev => ({
                                ...prev,
                                sampleTestCases: prev.sampleTestCases.filter((_, idx) => idx !== tcIdx)
                              }));
                            }}
                            className="text-xs text-rose-400 hover:text-rose-300"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit / Cancel */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowProblemForm(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (!problemForm.title) {
                      alert('Please provide problem title.');
                      return;
                    }
                    const ok = await executeAction('save_problem', problemForm);
                    if (ok) setShowProblemForm(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Problem</span>
                </button>
              </div>
            </div>
          )}

          {/* Existing Problems Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(learningStore?.codeArena?.problems || []).map(prob => (
              <div
                key={prob.id}
                className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 flex flex-col justify-between hover:border-violet-500/50 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      prob.difficulty === 'Easy' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
                      prob.difficulty === 'Medium' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' :
                      'text-rose-400 border-rose-500/30 bg-rose-500/10'
                    }`}>
                      {prob.difficulty}
                    </span>
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {prob.points} pts
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-violet-300 transition-colors">
                    {prob.title}
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">{prob.category}</p>
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-2">
                    {prob.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-800/80">
                  <button
                    onClick={() => {
                      setProblemForm({ ...prob });
                      setShowProblemForm(true);
                    }}
                    className="text-xs font-semibold text-violet-400 hover:text-violet-300"
                  >
                    Edit Problem
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${prob.title}"?`)) {
                        executeAction('delete_problem', null, prob.id);
                      }
                    }}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. DSA ALGORITHM VISUALIZER TECHNIQUE MANAGEMENT                          */}
      {/* ========================================================================= */}
      {activeTab === 'visualizer' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                DSA Algorithm Visualizer Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Configure algorithm simulation techniques (Bubble Sort, Quick Sort, etc.) with video lectures for the &quot;▶ Watch Lecture&quot; button.
              </p>
            </div>
            <button
              onClick={() => {
                setTechniqueForm({
                  id: null,
                  name: '',
                  category: 'Sorting',
                  timeComplexity: 'O(n log n)',
                  spaceComplexity: 'O(1)',
                  description: '',
                  youtubeUrl: '',
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true
                });
                setShowTechniqueForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Technique</span>
            </button>
          </div>

          {showTechniqueForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white">
                {techniqueForm.id ? 'Edit Technique' : 'Add Algorithm Visualization Technique'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Algorithm Name</label>
                  <input
                    type="text"
                    value={techniqueForm.name}
                    onChange={e => setTechniqueForm({ ...techniqueForm, name: e.target.value })}
                    placeholder="e.g., Quick Sort"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Time Complexity</label>
                  <input
                    type="text"
                    value={techniqueForm.timeComplexity}
                    onChange={e => setTechniqueForm({ ...techniqueForm, timeComplexity: e.target.value })}
                    placeholder="e.g., O(n log n)"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Space Complexity</label>
                  <input
                    type="text"
                    value={techniqueForm.spaceComplexity}
                    onChange={e => setTechniqueForm({ ...techniqueForm, spaceComplexity: e.target.value })}
                    placeholder="e.g., O(log n)"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-zinc-300">YouTube Lecture URL (Embedded in &quot;▶ Watch Lecture&quot;)</label>
                  <input
                    type="text"
                    value={techniqueForm.youtubeUrl}
                    onChange={e => setTechniqueForm({ ...techniqueForm, youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=Hoixgm4-P4M"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-zinc-300">Algorithm Mechanism Description</label>
                  <textarea
                    rows={2}
                    value={techniqueForm.description}
                    onChange={e => setTechniqueForm({ ...techniqueForm, description: e.target.value })}
                    placeholder="Picks an element as pivot and partitions the array..."
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowTechniqueForm(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await executeAction('save_technique', techniqueForm);
                    if (ok) setShowTechniqueForm(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                >
                  Save Technique
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(learningStore?.visualizerTechniques || []).map(tech => (
              <div key={tech.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">{tech.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    {tech.timeComplexity}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 line-clamp-2">{tech.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
                  <a
                    href={tech.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
                  >
                    <Youtube className="w-3.5 h-3.5 text-red-500" /> Video
                  </a>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTechniqueForm({ ...tech });
                        setShowTechniqueForm(true);
                      }}
                      className="text-violet-400 hover:text-violet-300 font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => executeAction('delete_technique', null, tech.id)}
                      className="text-rose-400 hover:text-rose-300 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TYPING SPEED ARENA MANAGEMENT                                          */}
      {/* ========================================================================= */}
      {activeTab === 'typing' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-violet-400" />
                Code Typing Speed Arena Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Configure syntax typing passages for Python, JavaScript, and C++ with target durations (30s, 60s, 120s).
              </p>
            </div>
            <button
              onClick={() => {
                setTypingForm({
                  id: null,
                  title: '',
                  language: 'Python',
                  difficulty: 'Medium',
                  duration: 60,
                  passage: '',
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true
                });
                setShowTypingForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Typing Test</span>
            </button>
          </div>

          {showTypingForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white">
                {typingForm.id ? 'Edit Typing Test' : 'Add Code Typing Test'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Test Title</label>
                  <input
                    type="text"
                    value={typingForm.title}
                    onChange={e => setTypingForm({ ...typingForm, title: e.target.value })}
                    placeholder="e.g., Python Binary Search Algorithm"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Language</label>
                  <select
                    value={typingForm.language}
                    onChange={e => setTypingForm({ ...typingForm, language: e.target.value })}
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  >
                    <option value="Python">Python</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="C++">C++</option>
                    <option value="Java">Java</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Duration</label>
                  <select
                    value={typingForm.duration}
                    onChange={e => setTypingForm({ ...typingForm, duration: parseInt(e.target.value, 10) || 60 })}
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs focus:border-violet-500 focus:outline-none"
                  >
                    <option value={30}>30 Seconds</option>
                    <option value={60}>60 Seconds</option>
                    <option value={120}>120 Seconds</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-zinc-300">Code Snippet Passage to Type</label>
                  <textarea
                    rows={5}
                    value={typingForm.passage}
                    onChange={e => setTypingForm({ ...typingForm, passage: e.target.value })}
                    placeholder="def binary_search(arr, target):&#10;    low, high = 0, len(arr) - 1..."
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-white text-xs focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowTypingForm(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await executeAction('save_typing_test', typingForm);
                    if (ok) setShowTypingForm(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                >
                  Save Test
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(learningStore?.typingTests || []).map(tt => (
              <div key={tt.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                    {tt.language} • {tt.duration}s
                  </span>
                  <span className="text-xs text-zinc-500">{tt.difficulty}</span>
                </div>
                <h3 className="text-sm font-bold text-white">{tt.title}</h3>
                <pre className="p-3 bg-zinc-950 rounded-xl text-[11px] font-mono text-zinc-400 overflow-x-auto max-h-24">
                  {tt.passage}
                </pre>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-xs">
                  <button
                    onClick={() => {
                      setTypingForm({ ...tt });
                      setShowTypingForm(true);
                    }}
                    className="text-violet-400 hover:text-violet-300 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => executeAction('delete_typing_test', null, tt.id)}
                    className="text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. COURSES & UNLIMITED LECTURES MANAGEMENT                                */}
      {/* ========================================================================= */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-violet-400" />
                Courses & Lecture Library Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Create structured technical courses and add unlimited video lectures with the &quot;ADD ANOTHER LECTURE&quot; control.
              </p>
            </div>
            <button
              onClick={() => {
                setCourseForm({
                  id: null,
                  title: '',
                  instructor: 'BVCEC Expert Faculty',
                  duration: '4h 30m',
                  level: 'Intermediate',
                  category: 'Computer Science',
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true,
                  lessons: [
                    { id: 1, title: 'Lesson 1: Introduction & Overview', duration: '15 mins', youtubeUrl: '', notes: '' }
                  ]
                });
                setShowCourseForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Course</span>
            </button>
          </div>

          {showCourseForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                <h3 className="text-base font-bold text-white">
                  {courseForm.id ? 'Edit Course & Lectures' : 'Create Course with Unlimited Video Lectures'}
                </h3>
                <button
                  onClick={() => setShowCourseForm(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Course Title</label>
                  <input
                    type="text"
                    value={courseForm.title}
                    onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                    placeholder="e.g., Advanced React 19 & Next.js Architecture"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Instructor</label>
                  <input
                    type="text"
                    value={courseForm.instructor}
                    onChange={e => setCourseForm({ ...courseForm, instructor: e.target.value })}
                    placeholder="e.g., Bhanu Prakash"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Level</label>
                  <select
                    value={courseForm.level}
                    onChange={e => setCourseForm({ ...courseForm, level: e.target.value })}
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Total Duration</label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })}
                    placeholder="e.g., 4h 30m"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Category</label>
                  <input
                    type="text"
                    value={courseForm.category}
                    onChange={e => setCourseForm({ ...courseForm, category: e.target.value })}
                    placeholder="e.g., Full Stack Development"
                    className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* UNLIMITED LECTURES SECTION WITH "ADD ANOTHER LECTURE" */}
              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-violet-400" />
                    <span>Course Curriculum Lectures ({courseForm.lessons.length})</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const newId = courseForm.lessons.length + 1;
                      setCourseForm(prev => ({
                        ...prev,
                        lessons: [
                          ...prev.lessons,
                          {
                            id: newId,
                            title: `Lesson ${newId}: New Lecture Module`,
                            duration: '20 mins',
                            youtubeUrl: '',
                            notes: ''
                          }
                        ]
                      }));
                    }}
                    className="text-xs px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold flex items-center gap-1.5 shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>ADD ANOTHER LECTURE</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {courseForm.lessons.map((les, lIdx) => (
                    <div key={lIdx} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-violet-400">Lesson #{lIdx + 1}</span>
                        {courseForm.lessons.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCourseForm(prev => ({
                                ...prev,
                                lessons: prev.lessons.filter((_, idx) => idx !== lIdx)
                              }));
                            }}
                            className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
                          >
                            Remove Lecture
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <div className="md:col-span-2">
                          <label className="text-[10px] text-zinc-500">Lecture Title</label>
                          <input
                            type="text"
                            value={les.title}
                            onChange={e => {
                              const updated = [...courseForm.lessons];
                              updated[lIdx].title = e.target.value;
                              setCourseForm({ ...courseForm, lessons: updated });
                            }}
                            placeholder="e.g., Server vs Client Components Deep-Dive"
                            className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-zinc-500">Duration</label>
                          <input
                            type="text"
                            value={les.duration}
                            onChange={e => {
                              const updated = [...courseForm.lessons];
                              updated[lIdx].duration = e.target.value;
                              setCourseForm({ ...courseForm, lessons: updated });
                            }}
                            placeholder="e.g., 18 mins"
                            className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="text-[10px] text-zinc-500">YouTube Video URL</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Youtube className="w-3.5 h-3.5 text-red-500" />
                            </div>
                            <input
                              type="text"
                              value={les.youtubeUrl}
                              onChange={e => {
                                const updated = [...courseForm.lessons];
                                updated[lIdx].youtubeUrl = e.target.value;
                                setCourseForm({ ...courseForm, lessons: updated });
                              }}
                              placeholder="https://www.youtube.com/watch?v=wm5gXB33950"
                              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs"
                            />
                          </div>
                        </div>
                        <div className="md:col-span-3">
                          <label className="text-[10px] text-zinc-500">Lesson Notes / Key Takeaways</label>
                          <input
                            type="text"
                            value={les.notes || ''}
                            onChange={e => {
                              const updated = [...courseForm.lessons];
                              updated[lIdx].notes = e.target.value;
                              setCourseForm({ ...courseForm, lessons: updated });
                            }}
                            placeholder="Key concept summary..."
                            className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Course */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCourseForm(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    if (!courseForm.title) {
                      alert('Please provide course title.');
                      return;
                    }
                    const ok = await executeAction('save_course', courseForm);
                    if (ok) setShowCourseForm(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Course & Lectures</span>
                </button>
              </div>
            </div>
          )}

          {/* Existing Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(learningStore?.courses || []).map(course => (
              <div key={course.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-violet-500/10 text-violet-300 border border-violet-500/20">
                      {course.level}
                    </span>
                    <span className="text-xs text-zinc-500">{course.duration}</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-2">{course.title}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{course.instructor}</p>
                  <p className="text-xs text-zinc-500 mt-2">
                    📚 {course.lessons?.length || 0} Lectures Included
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
                  <button
                    onClick={() => {
                      setCourseForm({ ...course });
                      setShowCourseForm(true);
                    }}
                    className="text-violet-400 hover:text-violet-300 font-semibold"
                  >
                    Edit Course
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete course "${course.title}"?`)) {
                        executeAction('delete_course', null, course.id);
                      }
                    }}
                    className="text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. PROGRAMMING LANGUAGES MANAGEMENT                                       */}
      {/* ========================================================================= */}
      {activeTab === 'languages' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Code2 className="w-5 h-5 text-violet-400" />
                Supported Programming Languages Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Manage supported languages in the cloud compiler (C, C++, Java, Python, JavaScript, TypeScript, Go, Rust).
              </p>
            </div>
            <button
              onClick={() => {
                setLangForm({
                  id: null,
                  name: '',
                  version: 'Latest',
                  fileExtension: '.code',
                  description: '',
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true
                });
                setShowLangForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Language</span>
            </button>
          </div>

          {showLangForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-5 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white">Add / Edit Language</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Language Name</label>
                  <input
                    type="text"
                    value={langForm.name}
                    onChange={e => setLangForm({ ...langForm, name: e.target.value })}
                    placeholder="e.g., Kotlin"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Version</label>
                  <input
                    type="text"
                    value={langForm.version}
                    onChange={e => setLangForm({ ...langForm, version: e.target.value })}
                    placeholder="e.g., 1.9"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">File Extension</label>
                  <input
                    type="text"
                    value={langForm.fileExtension}
                    onChange={e => setLangForm({ ...langForm, fileExtension: e.target.value })}
                    placeholder="e.g., .kt"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowLangForm(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await executeAction('save_language', langForm);
                    if (ok) setShowLangForm(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                >
                  Save Language
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(learningStore?.programmingLanguages || []).map(lang => (
              <div key={lang.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">{lang.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">
                    {lang.fileExtension}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">{lang.description || `Compiler version: ${lang.version}`}</p>
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
                  <button
                    onClick={() => {
                      setLangForm({ ...lang });
                      setShowLangForm(true);
                    }}
                    className="text-violet-400 hover:text-violet-300 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => executeAction('delete_language', null, lang.id)}
                    className="text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. LSRW LANGUAGE LAB MANAGEMENT & SUBMISSION REVIEW                       */}
      {/* ========================================================================= */}
      {activeTab === 'lsrw' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Headphones className="w-5 h-5 text-violet-400" />
                LSRW Language & Placement Communication Lab Management
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Manage Listening, Speaking, Reading, and Technical Writing modules and review student recordings & written assignments.
              </p>
            </div>
            <button
              onClick={() => {
                setLsrwForm({
                  id: null,
                  type: lsrwSubTab,
                  title: '',
                  audioUrl: '',
                  youtubeUrl: '',
                  passage: '',
                  prompt: '',
                  instructions: '',
                  wordLimit: 250,
                  timeLimitSec: 60,
                  questions: [
                    { id: 1, q: '', options: ['', '', '', ''], correct: 0 }
                  ],
                  targetBranches: ['ALL'],
                  targetSections: ['ALL'],
                  isPublished: true
                });
                setShowLsrwForm(true);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add LSRW Activity</span>
            </button>
          </div>

          {/* LSRW Sub-tabs */}
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
            <button
              onClick={() => setLsrwSubTab('listening')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lsrwSubTab === 'listening' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              🎧 Listening ({learningStore?.lsrw?.listening?.length || 0})
            </button>
            <button
              onClick={() => setLsrwSubTab('speaking')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lsrwSubTab === 'speaking' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              🎙️ Speaking ({learningStore?.lsrw?.speaking?.length || 0})
            </button>
            <button
              onClick={() => setLsrwSubTab('reading')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lsrwSubTab === 'reading' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              📖 Reading ({learningStore?.lsrw?.reading?.length || 0})
            </button>
            <button
              onClick={() => setLsrwSubTab('writing')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                lsrwSubTab === 'writing' ? 'bg-violet-600 text-white' : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              ✍️ Technical Writing ({learningStore?.lsrw?.writing?.length || 0})
            </button>
          </div>

          {/* LSRW Form Box */}
          {showLsrwForm && (
            <div className="bg-zinc-900 rounded-2xl border border-violet-500/40 p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-white">Add / Edit LSRW Activity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Activity Title</label>
                  <input
                    type="text"
                    value={lsrwForm.title}
                    onChange={e => setLsrwForm({ ...lsrwForm, title: e.target.value })}
                    placeholder="e.g., Distributed Systems Audio Comprehension"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Module Type</label>
                  <select
                    value={lsrwForm.type}
                    onChange={e => setLsrwForm({ ...lsrwForm, type: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  >
                    <option value="listening">Listening</option>
                    <option value="speaking">Speaking</option>
                    <option value="reading">Reading</option>
                    <option value="writing">Technical Writing</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-zinc-300">Audio / Video URL or Prompt Content</label>
                  <input
                    type="text"
                    value={lsrwForm.audioUrl || lsrwForm.prompt || lsrwForm.passage || ''}
                    onChange={e => setLsrwForm({ ...lsrwForm, prompt: e.target.value, audioUrl: e.target.value, passage: e.target.value })}
                    placeholder="URL or passage text..."
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowLsrwForm(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await executeAction('save_lsrw', lsrwForm);
                    if (ok) setShowLsrwForm(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                >
                  Save Activity
                </button>
              </div>
            </div>
          )}

          {/* LSRW Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(learningStore?.lsrw?.[lsrwSubTab] || []).map(item => (
              <div key={item.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-3">
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-zinc-400 line-clamp-3">
                  {item.passage || item.prompt || item.instructions || 'Standard assessment module.'}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
                  <button
                    onClick={() => {
                      setLsrwForm({ ...item, type: lsrwSubTab });
                      setShowLsrwForm(true);
                    }}
                    className="text-violet-400 hover:text-violet-300 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => executeAction('delete_lsrw', { type: lsrwSubTab }, item.id)}
                    className="text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HOD PROFILE CREDENTIALS MODAL                                             */}
      {/* ========================================================================= */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-violet-500/40 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-violet-500/10 rounded-lg border border-violet-500/20 text-violet-400">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">HOD Profile & Security</h3>
                  <p className="text-xs text-zinc-400">Update HOD User ID & Password</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {profileMsg && (
              <div className={`p-3 rounded-xl text-xs font-semibold ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300">
                  HOD User ID / Institutional Email
                </label>
                <input
                  type="email"
                  value={hodProfile.newEmail}
                  onChange={e => setHodProfile({ ...hodProfile, newEmail: e.target.value })}
                  placeholder="bsnmurthy@bvcgroup.in"
                  required
                  className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
                <p className="text-[10px] text-zinc-500 mt-1">Must end with @bvcgroup.in</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300">
                  New Password (Optional, leave blank to keep unchanged)
                </label>
                <input
                  type="password"
                  value={hodProfile.newPassword}
                  onChange={e => setHodProfile({ ...hodProfile, newPassword: e.target.value })}
                  placeholder="Enter new strong password"
                  className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              {hodProfile.newPassword && (
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Confirm New Password</label>
                  <input
                    type="password"
                    value={hodProfile.confirmPassword}
                    onChange={e => setHodProfile({ ...hodProfile, confirmPassword: e.target.value })}
                    placeholder="Repeat new password"
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {profileSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Credentials</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. FACULTY EVALUATION 4-CATEGORY RUBRIC CONFIGURATION                     */}
      {/* ========================================================================= */}
      {activeTab === 'rubric' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-5 rounded-2xl border border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Faculty Evaluation 4-Category Marking System (HOD Assessment Rubric)
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Configure the institutional 4-category assessment rubric. When you rename categories or adjust max marks, all Faculty Evaluation panels and Student Lab Reports synchronize automatically without requiring database migration or code changes.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveRubric}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-lg shadow-amber-600/20 cursor-pointer"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save & Sync 4-Category Rubric</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {rubricForm.categories?.map((cat, idx) => (
              <div 
                key={cat.id || idx}
                className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4 hover:border-amber-500/40 transition-all shadow-md"
              >
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                    Category {idx + 1}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Max: {cat.maxMarks} M
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">
                      Category Display Name
                    </label>
                    <input
                      type="text"
                      value={cat.name}
                      onChange={(e) => {
                        const updated = [...rubricForm.categories];
                        updated[idx].name = e.target.value;
                        setRubricForm({ ...rubricForm, categories: updated });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-semibold focus:border-amber-500 focus:outline-none"
                      placeholder={`e.g., ${idx === 0 ? 'Algorithm / Logic' : idx === 1 ? 'Program Execution' : idx === 2 ? 'Output / Accuracy' : 'Code Quality'}`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">
                      Max Marks Allocation
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={cat.maxMarks}
                      onChange={(e) => {
                        const updated = [...rubricForm.categories];
                        const val = parseFloat(e.target.value) || 0;
                        updated[idx].maxMarks = val;
                        const sum = updated.reduce((s, c) => s + (parseFloat(c.maxMarks) || 0), 0);
                        setRubricForm({ ...rubricForm, categories: updated, totalMarks: sum });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs font-mono font-bold focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Rubric Summary Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-zinc-900 to-indigo-950/30 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Computed Institutional Total: {rubricForm.totalMarks || 40} Marks</span>
              </h3>
              <p className="text-xs text-zinc-400">
                Formula: ({rubricForm.categories?.map(c => `${c.name || 'Cat'}: ${c.maxMarks}`).join(' + ') || '10 + 10 + 10 + 10'}) = {rubricForm.totalMarks || 40} Marks Total.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveRubric}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save 4-Category Rubric</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD PRACTICE CATEGORY MODAL                                               */}
      {/* ========================================================================= */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-violet-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-violet-500/10 rounded-lg border border-violet-500/20 text-violet-400">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add Practice Category</h3>
                  <p className="text-xs text-zinc-400">Create a new category for Practice Arena drills</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewCategory} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300">
                  Category Name
                </label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  placeholder="e.g., Cloud Architecture, AI & ML, Full Stack Web"
                  required
                  autoFocus
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:border-violet-500 focus:outline-none"
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  Once added, this category is instantly accessible when creating practice activities and appears for students in the Practice Arena.
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
