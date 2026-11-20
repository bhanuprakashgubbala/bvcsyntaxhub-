"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Keyboard, 
  ArrowLeft, 
  Play, 
  RotateCcw, 
  Award, 
  Flame, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  Clock,
  Code2,
  RefreshCw
} from "lucide-react";
import Link from "next/link";

const DEFAULT_SNIPPETS = {
  Python: [
    `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1`,
    `def fibonacci(n):\n    if n <= 1:\n        return n\n    dp = [0] * (n + 1)\n    dp[1] = 1\n    for i in range(2, n + 1):\n        dp[i] = dp[i - 1] + dp[i - 2]\n    return dp[n]`
  ],
  JavaScript: [
    `const fetchUserData = async (userId) => {\n  try {\n    const response = await fetch(\`/api/user/\${userId}\`);\n    if (!response.ok) throw new Error("Fetch failed");\n    const data = await response.json();\n    return data;\n  } catch (err) {\n    console.error(err);\n  }\n};`,
    `function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = Math.floor(arr.length / 2);\n  const left = mergeSort(arr.slice(0, mid));\n  const right = mergeSort(arr.slice(mid));\n  return merge(left, right);\n}`
  ],
  "C++": [
    `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {1, 2, 3, 4, 5};\n    for (int num : nums) {\n        cout << num * 2 << " ";\n    }\n    return 0;\n}`,
  ]
};

export default function TypingTestPage() {
  const [snippetsByLang, setSnippetsByLang] = useState(DEFAULT_SNIPPETS);
  const [lang, setLang] = useState("Python");
  const [snippetIndex, setSnippetIndex] = useState(0);
  const [duration, setDuration] = useState(60); // 30, 60, 120 seconds
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [personalBest, setPersonalBest] = useState(0);

  // Load tests from API
  useEffect(() => {
    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id') || '') : '';
    const branch = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-branch') || '') : '';
    const section = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-section') || '') : '';

    fetch(`/api/learning-hub/content?module=typingTests&studentId=${encodeURIComponent(studentId)}&branch=${encodeURIComponent(branch)}&section=${encodeURIComponent(section)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.typingTests) {
          if (data.typingTests.bestWpm) {
            setPersonalBest(data.typingTests.bestWpm);
          }
          if (data.typingTests.tests?.length) {
            const mapped = { ...DEFAULT_SNIPPETS };
            data.typingTests.tests.forEach(t => {
              const l = t.language || 'Python';
              if (!mapped[l]) mapped[l] = [];
              if (t.passage && !mapped[l].includes(t.passage)) {
                mapped[l].push(t.passage);
              }
            });
            setSnippetsByLang(mapped);
          }
        }
      })
      .catch(e => console.warn('Could not load typing tests from hub:', e));

    if (typeof window !== "undefined") {
      const savedPb = localStorage.getItem("nextgen-best-wpm");
      if (savedPb) setPersonalBest(parseInt(savedPb, 10));
    }
  }, []);

  const snippets = snippetsByLang[lang] || snippetsByLang["Python"] || DEFAULT_SNIPPETS.Python;
  const snippet = snippets[snippetIndex] || snippets[0];
  const [typedInput, setTypedInput] = useState("");
  const inputRef = useRef(null);

  // Play synthetic mechanical click sound
  const playClickSound = () => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.04);
    } catch (e) {}
  };

  // Metrics calculation
  let correctChars = 0;
  for (let i = 0; i < typedInput.length; i++) {
    if (typedInput[i] === snippet[i]) correctChars++;
  }
  const totalChars = typedInput.length;
  const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
  
  const calculateWPM = () => {
    const elapsedSeconds = Math.max(1, duration - timeLeft);
    const words = correctChars / 5;
    const minutes = elapsedSeconds / 60;
    return Math.round(words / minutes);
  };

  const currentWpm = calculateWPM();

  const endTest = () => {
    setIsActive(false);
    setIsFinished(true);

    const wpm = calculateWPM();
    if (wpm > personalBest) {
      setPersonalBest(wpm);
      if (typeof window !== "undefined") {
        localStorage.setItem("nextgen-best-wpm", String(wpm));
      }
    }

    // Submit result to progress tracking API
    const studentId = typeof window !== 'undefined' ? (localStorage.getItem('bvcec-user-id') || localStorage.getItem('nextgen-user-id')) : null;
    if (studentId) {
      fetch('/api/learning-hub/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: studentId,
          type: 'typing_result',
          data: {
            testId: `${lang}-${duration}`,
            wpm,
            accuracy,
            correctChars,
            incorrectChars: totalChars - correctChars,
            timeSpent: duration - timeLeft
          }
        })
      }).catch(() => {});
    }
  };

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            endTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const resetTest = () => {
    setIsActive(false);
    setIsFinished(false);
    setTimeLeft(duration);
    setTypedInput("");
  };

  const handleInputChange = (e) => {
    if (!isActive && !isFinished) {
      setIsActive(true);
    }
    const val = e.target.value;
    setTypedInput(val);
    playClickSound();

    if (val.length >= snippet.length) {
      endTest();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header matching Screenshot 5 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/user" className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-zinc-50 flex items-center gap-2">
              <Keyboard className="w-6 h-6 text-violet-400" />
              Code Typing Speed Arena
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">Test and improve your programming syntax typing speed and precision.</p>
          </div>
        </div>

        {/* Configuration Toolbar matching Screenshot 5 */}
        <div className="flex items-center gap-2">
          {/* Sound toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title={soundEnabled ? "Mute Mechanical Clicks" : "Enable Sound"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          </button>

          {/* Language Selector */}
          <select
            value={lang}
            onChange={(e) => {
              setLang(e.target.value);
              setSnippetIndex(0);
              resetTest();
            }}
            className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-semibold rounded-xl px-3 py-2 outline-none cursor-pointer"
          >
            {Object.keys(snippetsByLang).map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          {/* Duration Selector pills matching Screenshot 5 */}
          <div className="flex bg-zinc-900 border border-zinc-800 rounded-xl p-0.5">
            {[30, 60, 120].map(sec => (
              <button
                key={sec}
                onClick={() => {
                  setDuration(sec);
                  setTimeLeft(sec);
                  resetTest();
                }}
                className={`px-3 py-1 text-xs font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  duration === sec ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Dashboard HUD matching Screenshot 5 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <p className="text-xs text-zinc-500 font-mono uppercase mb-1">Typing Speed</p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-3xl font-bold font-mono text-violet-400">{currentWpm}</span>
            <span className="text-xs text-zinc-500 font-mono">WPM</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <p className="text-xs text-zinc-500 font-mono uppercase mb-1">Accuracy</p>
          <div className="flex items-center justify-center gap-1">
            <span className={`text-3xl font-bold font-mono ${accuracy >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {accuracy}%
            </span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <p className="text-xs text-zinc-500 font-mono uppercase mb-1">Time Left</p>
          <div className="flex items-center justify-center gap-1">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-3xl font-bold font-mono text-cyan-400">{timeLeft}s</span>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center">
          <p className="text-xs text-zinc-500 font-mono uppercase mb-1">Personal Best</p>
          <div className="flex items-center justify-center gap-1">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-3xl font-bold font-mono text-amber-400">
              {personalBest} WPM
            </span>
          </div>
        </div>
      </div>

      {/* Typing Playground matching Screenshot 5 */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 space-y-4 shadow-sm relative">
        <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
          <span className="text-violet-400 font-semibold">&lt;/&gt; {lang} Snippet #{snippetIndex + 1}</span>
          <span>Click text to focus and type</span>
        </div>

        {/* Code display with character-by-character color highlighting */}
        <div 
          onClick={() => inputRef.current?.focus()}
          className="p-6 bg-zinc-950 border border-zinc-800 rounded-xl font-mono text-base md:text-lg leading-relaxed whitespace-pre-wrap select-none min-h-[200px] cursor-text tracking-wide"
        >
          {snippet.split("").map((char, index) => {
            let color = "text-zinc-600";
            if (index < typedInput.length) {
              if (typedInput[index] === char) {
                color = "text-emerald-400";
              } else {
                color = "text-rose-400 bg-rose-500/20 rounded px-0.5";
              }
            } else if (index === typedInput.length) {
              color = "text-zinc-200 border-b-2 border-violet-400 animate-pulse";
            }
            return (
              <span key={index} className={color}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Hidden text area to capture user typing */}
        <textarea
          ref={inputRef}
          value={typedInput}
          onChange={handleInputChange}
          disabled={isFinished}
          className="opacity-0 absolute inset-0 pointer-events-none"
          autoFocus
        />

        {/* Post-test Results Banner */}
        {isFinished && (
          <div className="p-5 rounded-xl bg-violet-500/10 border border-violet-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in duration-200">
            <div>
              <h4 className="font-bold text-zinc-50 text-base flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Session Complete!
              </h4>
              <p className="text-xs text-zinc-300 mt-1">
                You typed at <strong className="text-violet-300 font-mono">{currentWpm} WPM</strong> with <strong className="text-emerald-300 font-mono">{accuracy}% accuracy</strong>.
              </p>
            </div>
            <button
              onClick={resetTest}
              className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
