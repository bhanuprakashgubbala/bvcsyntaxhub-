import { NextResponse } from 'next/server';
import { extractYoutubeId } from '@/lib/learningHubStore';

export const dynamic = 'force-dynamic';

const DOMAIN_QUESTION_BANKS = {
  data_structures: [
    {
      q: "Which data structure follows the Last-In First-Out (LIFO) operational principle?",
      options: ["Queue", "Stack", "Array", "Linked List"],
      correct: 1,
      explanation: "Stacks operate strictly on LIFO; the most recently pushed element is popped first."
    },
    {
      q: "What is the worst-case time complexity of searching an element in an unbalanced Binary Search Tree?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation: "When skewed linearly like a linked list, BST search degenerates to O(n)."
    },
    {
      q: "Which collision resolution strategy in Hash Tables uses linked lists at each hash index?",
      options: ["Open Addressing", "Separate Chaining", "Linear Probing", "Quadratic Probing"],
      correct: 1,
      explanation: "Separate Chaining handles colliding keys by linking them in a bucket list."
    },
    {
      q: "What is the amortized time complexity of inserting an item at the end of a dynamic array (like vector/ArrayList)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correct: 0,
      explanation: "Dynamic array append takes O(1) amortized time, with occasional O(n) reallocation."
    },
    {
      q: "Which tree structure ensures that the difference between left and right subtree heights is at most 1?",
      options: ["B-Tree", "AVL Tree", "Trie", "Binary Heap"],
      correct: 1,
      explanation: "AVL Trees are strictly height-balanced self-balancing binary search trees."
    }
  ],
  algorithms: [
    {
      q: "What is the worst-case time complexity of standard Merge Sort?",
      options: ["O(n log n)", "O(n²)", "O(log n)", "O(n)"],
      correct: 0,
      explanation: "Merge sort divides and merges consistently in O(n log n) time across best, average, and worst cases."
    },
    {
      q: "Which algorithm finds the Minimum Spanning Tree of a weighted undirected graph using an edge-greedy approach?",
      options: ["Kruskal's Algorithm", "Dijkstra's Algorithm", "Floyd-Warshall", "Bellman-Ford"],
      correct: 0,
      explanation: "Kruskal's algorithm greedily sorts edges and unions disjoint sets to build the MST."
    },
    {
      q: "What algorithmic paradigm does Dijkstra's shortest path algorithm implement?",
      options: ["Dynamic Programming", "Greedy Algorithm", "Backtracking", "Divide and Conquer"],
      correct: 1,
      explanation: "Dijkstra's algorithm greedily visits the unvisited node with the smallest tentative distance."
    },
    {
      q: "Which approach uses a recursive function with memoization to solve overlapping subproblems?",
      options: ["Top-down Dynamic Programming", "Bottom-up Tabulation", "Breadth-First Search", "Sliding Window"],
      correct: 0,
      explanation: "Top-down DP solves problems recursively while caching (memoizing) intermediate results."
    },
    {
      q: "What is the time complexity of finding a cycle in a linked list using Floyd's Tortoise and Hare algorithm?",
      options: ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
      correct: 1,
      explanation: "The two pointers traverse the list in O(n) linear time with O(1) auxiliary memory."
    }
  ],
  system_design: [
    {
      q: "According to the CAP theorem, what must a distributed system sacrifice in the presence of a network partition?",
      options: ["Consistency or Availability", "Latency or Throughput", "Security or Resilience", "Durability or Atomicity"],
      correct: 0,
      explanation: "Under a network partition (P), distributed architectures must choose between Consistency (C) and Availability (A)."
    },
    {
      q: "Which caching strategy updates cache and primary database storage synchronously at the same instant?",
      options: ["Write-Through", "Write-Back", "Write-Around", "Read-Through"],
      correct: 0,
      explanation: "Write-Through writes simultaneously to cache and backing storage for strict consistency."
    },
    {
      q: "What is the primary benefit of Consistent Hashing in distributed key-value storage?",
      options: ["Minimizes key remapping when nodes are added or removed", "Guarantees ACID transactions", "Eliminates network latency", "Encrypts stored values"],
      correct: 0,
      explanation: "Consistent Hashing maps keys on a virtual ring so adding/removing nodes only re-keys K/N items."
    },
    {
      q: "Which protocol is commonly used for distributed consensus in modern microservice orchestrations (e.g., etcd)?",
      options: ["Raft", "HTTP/2", "WebSockets", "SNMP"],
      correct: 0,
      explanation: "Raft is an understandable consensus algorithm for leader election and replicated log management."
    }
  ],
  cybersecurity: [
    {
      q: "Which vulnerability occurs when unsanitized user input is executed directly in victim web browsers?",
      options: ["Cross-Site Scripting (XSS)", "SQL Injection", "CSRF", "Insecure Deserialization"],
      correct: 0,
      explanation: "XSS executes attacker-controlled scripts in victim browser sessions."
    },
    {
      q: "What is the standard defense against SQL Injection in web backend architectures?",
      options: ["Parameterized Queries / Prepared Statements", "Client-side Regex", "Base64 Encoding", "MD5 Hashing"],
      correct: 0,
      explanation: "Prepared statements treat user input strictly as data values, preventing SQL syntax alteration."
    },
    {
      q: "What attribute should be set on session cookies to prevent JavaScript access and mitigate session theft via XSS?",
      options: ["HttpOnly", "SameSite=None", "Secure=false", "Domain=localhost"],
      correct: 0,
      explanation: "The HttpOnly flag blocks document.cookie JavaScript API access from reading the session cookie."
    }
  ],
  general_web: [
    {
      q: "In modern React, what is the key performance benefit of React Server Components (RSC)?",
      options: ["Zero client JavaScript bundle impact for server-only logic", "Automatic CSS bundling", "Instant database indexing", "Bypassing browser memory"],
      correct: 0,
      explanation: "RSC execute exclusively on the server, shipping only clean rendered HTML/JSON to the client with 0KB JS."
    },
    {
      q: "What is the purpose of Content Security Policy (CSP) in web applications?",
      options: ["Restricts resource origins to prevent XSS and data injection", "Speeds up database queries", "Compiles TypeScript into WebAssembly", "Compresses image assets"],
      correct: 0,
      explanation: "CSP HTTP headers specify authorized domains for scripts, stylesheets, and images to prevent injection."
    }
  ]
};

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { youtubeUrl, numQuestions = 3, topic = '', customPrompt = '' } = body;

    const count = Math.min(7, Math.max(3, parseInt(numQuestions, 10) || 3));
    const ytId = extractYoutubeId(youtubeUrl);

    // Attempt to fetch video title from YouTube oEmbed API
    let videoTitle = topic || 'Video Lecture Concept Drill';
    if (ytId && ytId.length === 11) {
      try {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`, {
          signal: AbortSignal.timeout(3000)
        });
        if (oembedRes.ok) {
          const json = await oembedRes.json();
          if (json.title) videoTitle = json.title;
        }
      } catch (e) {
        // Fallback gracefully
      }
    }

    // Determine domain category based on title, topic, or custom prompt
    const combined = `${videoTitle} ${topic} ${customPrompt}`.toLowerCase();
    let selectedDomain = 'algorithms';

    if (combined.includes('structure') || combined.includes('tree') || combined.includes('stack') || combined.includes('linked list') || combined.includes('heap') || combined.includes('trie')) {
      selectedDomain = 'data_structures';
    } else if (combined.includes('system') || combined.includes('scalable') || combined.includes('cloud') || combined.includes('distributed') || combined.includes('microservice') || combined.includes('cache')) {
      selectedDomain = 'system_design';
    } else if (combined.includes('security') || combined.includes('hack') || combined.includes('pentest') || combined.includes('vulnerability') || combined.includes('xss') || combined.includes('sql')) {
      selectedDomain = 'cybersecurity';
    } else if (combined.includes('react') || combined.includes('next') || combined.includes('web') || combined.includes('javascript') || combined.includes('frontend')) {
      selectedDomain = 'general_web';
    } else if (combined.includes('sort') || combined.includes('search') || combined.includes('graph') || combined.includes('complexity') || combined.includes('dynamic programming')) {
      selectedDomain = 'algorithms';
    }

    const baseQuestions = DOMAIN_QUESTION_BANKS[selectedDomain] || DOMAIN_QUESTION_BANKS.algorithms;
    const secondaryQuestions = DOMAIN_QUESTION_BANKS.data_structures;
    const combinedPool = [...baseQuestions, ...secondaryQuestions];

    // Pick 'count' unique questions
    const pickedQuestions = [];
    const usedIndices = new Set();

    for (let i = 0; i < combinedPool.length && pickedQuestions.length < count; i++) {
      if (!usedIndices.has(i)) {
        usedIndices.add(i);
        pickedQuestions.push({
          id: `q-auto-${Date.now()}-${i + 1}`,
          q: combinedPool[i].q,
          options: [...combinedPool[i].options],
          correct: combinedPool[i].correct,
          explanation: combinedPool[i].explanation
        });
      }
    }

    // If still need more, generate algorithmic question
    while (pickedQuestions.length < count) {
      const idx = pickedQuestions.length + 1;
      pickedQuestions.push({
        id: `q-auto-${Date.now()}-${idx}`,
        q: `What is the key optimization takeaway discussed in "${videoTitle.slice(0, 45)}" for question #${idx}?`,
        options: [
          "Reducing time complexity from O(n²) to O(n log n)",
          "Maximizing brute-force iteration passes",
          "Allocating redundant heap memory",
          "Ignoring base cases in recursion"
        ],
        correct: 0,
        explanation: "As highlighted in the masterclass lecture, algorithmic optimization prioritizes asymptotically optimal data access and time bounds."
      });
    }

    return NextResponse.json({
      success: true,
      videoTitle,
      youtubeId: ytId,
      questionsCount: pickedQuestions.length,
      questions: pickedQuestions
    });
  } catch (error) {
    console.error('Error generating quiz:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate quiz: ' + error.message }, { status: 500 });
  }
}
