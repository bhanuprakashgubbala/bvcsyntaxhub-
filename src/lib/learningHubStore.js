import fs from 'fs';
import path from 'path';

const STORE_FILE = path.join(process.cwd(), 'prisma', 'learning_hub_store.json');

const INITIAL_STORE = {
  // 1. Code Arena Categories & Problems
  codeArena: {
    categories: [
      "All Problems",
      "Algorithms",
      "Data Structures",
      "Algorithm Analysis and Complexity",
      "Programming Fundamentals"
    ],
    problems: [
      {
        id: "cmuin6n5w0000bqcb7djbbms5",
        title: "Two Sum",
        category: "Algorithms",
        difficulty: "Easy",
        points: 10,
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
        constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9",
        inputFormat: "First line contains integer n, second line contains n space-separated integers, third line contains target.",
        outputFormat: "Two space-separated indices [i, j]",
        sampleTestCases: [
          { input: "4\n2 7 11 15\n9", expected: "0 1", isHidden: false },
          { input: "3\n3 2 4\n6", expected: "1 2", isHidden: false }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      },
      {
        id: "cmuin6n630001bqcb9zfey203",
        title: "Reverse a Linked List",
        category: "Data Structures",
        difficulty: "Medium",
        points: 20,
        description: "Given the head of a singly linked list, reverse the list, and return the reversed list.\n\nImplement the reversal iteratively in O(n) time and O(1) extra space.",
        constraints: "The number of nodes in the list is in the range [0, 5000].\n-5000 <= Node.val <= 5000",
        inputFormat: "Space-separated list of node values",
        outputFormat: "Space-separated reversed node values",
        sampleTestCases: [
          { input: "1 2 3 4 5", expected: "5 4 3 2 1", isHidden: false },
          { input: "1 2", expected: "2 1", isHidden: false }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      },
      {
        id: "cmuin6n670002bqcbov79llay",
        title: "Merge K Sorted Lists",
        category: "Algorithms",
        difficulty: "Hard",
        points: 40,
        description: "You are given an array of `k` linked-lists lists, each linked-list is sorted in ascending order.\n\nMerge all the linked-lists into one sorted linked-list and return it.",
        constraints: "k == lists.length\n0 <= k <= 10^4\n0 <= lists[i].length <= 500",
        inputFormat: "k followed by k lines of sorted space-separated integers",
        outputFormat: "Merged sorted space-separated integers",
        sampleTestCases: [
          { input: "3\n1 4 5\n1 3 4\n2 6", expected: "1 1 2 3 4 4 5 6", isHidden: false }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      },
      {
        id: "prob-comp-01",
        title: "Asymptotic Analysis of Nested Loops",
        category: "Algorithm Analysis and Complexity",
        difficulty: "Easy",
        points: 10,
        description: "Analyze the total number of operations performed by an algorithm where outer loop runs n times and inner loop doubles its index variable until n.",
        constraints: "1 <= n <= 10^6",
        inputFormat: "Single integer n",
        outputFormat: "Order of complexity notation O(f(n))",
        sampleTestCases: [
          { input: "16", expected: "O(n log n)", isHidden: false }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      },
      {
        id: "prob-prog-01",
        title: "Memory Scope and Variable Lifetime",
        category: "Programming Fundamentals",
        difficulty: "Easy",
        points: 10,
        description: "Implement a persistent state counter demonstrating static/global variable allocation in heap vs stack memory across function calls.",
        constraints: "Function invoked k times, 1 <= k <= 1000",
        inputFormat: "Sequence of method calls",
        outputFormat: "State values",
        sampleTestCases: [
          { input: "3", expected: "1 2 3", isHidden: false }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      }
    ]
  },

  // 2. Practice Arena Categories & Activities
  practiceArena: {
    categories: [
      "Data Structures",
      "Algorithms",
      "Algorithm Analysis and Complexity",
      "System Design",
      "Cyber Security"
    ],
    activities: [
      {
        id: "pa-ds",
        title: "Data Structures",
        category: "Data Structures",
        subtitle: "3 Challenges Available",
        iconType: "Database",
        youtubeUrl: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
        youtubeId: "RBSGKlAvoiM",
        videoTitle: "Data Structures & Algorithms - Full Computer Science Course",
        description: "Master linear and non-linear memory structures: Stacks, Queues, Binary Trees, and Hash Tables with asymptotic time guarantees.",
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true,
        questions: [
          {
            id: "q-ds-1",
            q: "Which data structure operates strictly on a LIFO (Last-In First-Out) mechanism?",
            options: ["Queue", "Stack", "Array", "Linked List"],
            correct: 1,
            explanation: "Stacks operate on Last-In First-Out. The most recently pushed item is popped first."
          },
          {
            id: "q-ds-2",
            q: "What is the worst-case lookup time in an unbalanced (skewed) Binary Search Tree?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
            correct: 2,
            explanation: "When skewed into a linked list structure, BST search degrades to linear time O(n)."
          },
          {
            id: "q-ds-3",
            q: "Which collision resolution technique stores colliding elements in a linked list attached to each hash bucket?",
            options: ["Open Addressing", "Separate Chaining", "Linear Probing", "Double Hashing"],
            correct: 1,
            explanation: "Separate Chaining stores colliding elements in a linked list attached to each bucket."
          }
        ]
      },
      {
        id: "pa-algo",
        title: "Algorithms & Complexity",
        category: "Algorithms",
        subtitle: "2 Challenges Available",
        iconType: "Code2",
        youtubeUrl: "https://www.youtube.com/watch?v=0IAPZzGSbME",
        youtubeId: "0IAPZzGSbME",
        videoTitle: "Algorithms Analysis & Asymptotic Complexity In-Depth",
        description: "Understand divide-and-conquer recurrences, Big-O bounds, and optimal graph greedy traversal.",
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true,
        questions: [
          {
            id: "q-algo-1",
            q: "What is the time complexity of Merge Sort in the worst case?",
            options: ["O(n log n)", "O(n²)", "O(log n)", "O(n)"],
            correct: 0,
            explanation: "Merge Sort consistently divides the array and merges in O(n log n) across all cases."
          },
          {
            id: "q-algo-2",
            q: "Which algorithm finds the Minimum Spanning Tree of a connected, undirected graph using a disjoint-set union?",
            options: ["Kruskal's Algorithm", "Dijkstra's Algorithm", "Bellman-Ford", "Floyd-Warshall"],
            correct: 0,
            explanation: "Kruskal's algorithm sorts edges by weight and uses DSU to prevent cycle formation."
          }
        ]
      },
      {
        id: "pa-sys",
        title: "System Design",
        category: "System Design",
        subtitle: "2 Challenges Available",
        iconType: "Laptop",
        youtubeUrl: "https://www.youtube.com/watch?v=m8Icp_Cid5o",
        youtubeId: "m8Icp_Cid5o",
        videoTitle: "System Design for Beginners - Scalable Distributed Architectures",
        description: "High-level component design, CAP theorem trade-offs, consistent hashing, and caching topologies.",
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true,
        questions: [
          {
            id: "q-sys-1",
            q: "Which caching strategy writes data to cache and primary database at the exact same time?",
            options: ["Write-Through", "Write-Back", "Write-Around", "Read-Through"],
            correct: 0,
            explanation: "Write-Through ensures cache and database consistency by writing to both synchronously."
          },
          {
            id: "q-sys-2",
            q: "According to the CAP theorem, what does a distributed system trade off in the presence of network partition?",
            options: ["Consistency vs Availability", "Cost vs Speed", "Security vs Privacy", "CPU vs Memory"],
            correct: 0,
            explanation: "Under network partition (P), a distributed system must choose between Consistency (C) and Availability (A)."
          }
        ]
      },
      {
        id: "pa-sec",
        title: "Cybersecurity & PenTest",
        category: "Cyber Security",
        subtitle: "2 Challenges Available",
        iconType: "Shield",
        youtubeUrl: "https://www.youtube.com/watch?v=WnN6dbos5u8",
        youtubeId: "WnN6dbos5u8",
        videoTitle: "Cybersecurity Full Course - Ethical Hacking & Web Defense",
        description: "OWASP Top 10 vulnerabilities, input sanitation, session hijacking prevention, and cryptographic integrity.",
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true,
        questions: [
          {
            id: "q-sec-1",
            q: "Which security vulnerability allows an attacker to manipulate backend SQL database queries through unescaped user input?",
            options: ["Cross-Site Scripting (XSS)", "SQL Injection (SQLi)", "Cross-Site Request Forgery (CSRF)", "Buffer Overflow"],
            correct: 1,
            explanation: "SQL Injection occurs when untrusted user input is directly concatenated into dynamic SQL queries."
          },
          {
            id: "q-sec-2",
            q: "What is the primary countermeasure against Cross-Site Scripting (XSS)?",
            options: ["Strict output encoding & Content Security Policy (CSP)", "Using HTTP GET instead of POST", "Increasing database pool size", "Disabling cookies"],
            correct: 0,
            explanation: "Output context-aware encoding and strict CSP headers prevent browser script execution."
          }
        ]
      }
    ]
  },

  // 3. DSA Algorithm Visualizer Techniques
  visualizerTechniques: [
    {
      id: "bubbleSort",
      name: "Bubble Sort",
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      description: "Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.",
      youtubeUrl: "https://www.youtube.com/watch?v=xli_FI7CuzA",
      youtubeId: "xli_FI7CuzA",
      category: "Sorting",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "insertionSort",
      name: "Insertion Sort",
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      description: "Builds the final sorted array one item at a time by repeatedly taking the next element and inserting it into the sorted portion.",
      youtubeUrl: "https://www.youtube.com/watch?v=OGzPmgsI-pQ",
      youtubeId: "OGzPmgsI-pQ",
      category: "Sorting",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "mergeSort",
      name: "Merge Sort",
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(n)",
      description: "Divide-and-conquer algorithm that divides the input array into two halves, recursively sorts them, and merges them back.",
      youtubeUrl: "https://www.youtube.com/watch?v=4VqmGXwpLqc",
      youtubeId: "4VqmGXwpLqc",
      category: "Sorting",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "quickSort",
      name: "Quick Sort",
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(log n)",
      description: "Picks an element as pivot and partitions the array around the picked pivot, placing elements smaller than pivot to left.",
      youtubeUrl: "https://www.youtube.com/watch?v=Hoixgm4-P4M",
      youtubeId: "Hoixgm4-P4M",
      category: "Sorting",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    }
  ],

  // 4. Typing Tests Configuration
  typingTests: [
    {
      id: "tt-py-1",
      testName: "Python Binary Search Implementation",
      language: "Python",
      duration: 60,
      difficulty: "Medium",
      minSpeedWpm: 30,
      minAccuracy: 90,
      instructions: "Type the complete algorithmic binary search implementation with correct Python indentation and syntax.",
      passage: "def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "tt-js-1",
      testName: "JavaScript Async Fetch Handler",
      language: "JavaScript",
      duration: 60,
      difficulty: "Medium",
      minSpeedWpm: 35,
      minAccuracy: 92,
      instructions: "Type the asynchronous API handler with try-catch block and JSON response parsing.",
      passage: "const fetchUserData = async (userId) => {\n  try {\n    const response = await fetch(`/api/user/${userId}`);\n    if (!response.ok) throw new Error(\"Fetch failed\");\n    const data = await response.json();\n    return data;\n  } catch (err) {\n    console.error(err);\n  }\n};",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "tt-cpp-1",
      testName: "C++ Vector Iteration",
      language: "C++",
      duration: 60,
      difficulty: "Easy",
      minSpeedWpm: 25,
      minAccuracy: 88,
      instructions: "Type standard C++ STL vector iteration with cout stream printing.",
      passage: "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> nums = {1, 2, 3, 4, 5};\n    for (int num : nums) {\n        cout << num * 2 << \" \";\n    }\n    return 0;\n}",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    }
  ],

  // 5. Programming Languages Management
  programmingLanguages: [
    {
      id: "python",
      name: "Python",
      version: "3.12 LTS",
      extension: ".py",
      description: "Interpreted, high-level language with dynamic semantics for AI, Web, and DSA.",
      logoIcon: "Terminal",
      learningResources: [
        { title: "Official Documentation", url: "https://docs.python.org/3/" },
        { title: "Python Standard Library", url: "https://docs.python.org/3/library/" }
      ],
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "java",
      name: "Java",
      version: "OpenJDK 21",
      extension: ".java",
      description: "Class-based, object-oriented language for enterprise architectures and Android.",
      logoIcon: "Code2",
      learningResources: [
        { title: "Oracle Java SE Docs", url: "https://docs.oracle.com/en/java/" }
      ],
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "c",
      name: "C",
      version: "GCC 13 / C17",
      extension: ".c",
      description: "Foundational procedural programming language with low-level memory access.",
      logoIcon: "Cpu",
      learningResources: [
        { title: "ISO C Standard Docs", url: "https://en.cppreference.com/w/c" }
      ],
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "cpp",
      name: "C++",
      version: "G++ 13 / C++20",
      extension: ".cpp",
      description: "General-purpose language with object-oriented and generic programming features.",
      logoIcon: "Cpu",
      learningResources: [
        { title: "cppreference.com", url: "https://en.cppreference.com/w/" }
      ],
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    },
    {
      id: "javascript",
      name: "JavaScript",
      version: "Node.js 20 LTS",
      extension: ".js",
      description: "Multi-paradigm language of the web with non-blocking event-driven runtime.",
      logoIcon: "Laptop",
      learningResources: [
        { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" }
      ],
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true
    }
  ],

  // 6. Courses & Unlimited YouTube Lectures Library
  courses: [
    {
      id: "course-1",
      title: "Advanced React 19 & Next.js Architecture",
      instructor: "Bhanu Prakash",
      duration: "4h 30m",
      level: "Advanced",
      category: "Full Stack Development",
      description: "Master React Server Components, progressive streaming with Suspense, Server Actions, Route Handlers, and Edge caching.",
      thumbnail: "/bvc-logo.png",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true,
      lessons: [
        {
          id: 1,
          order: 1,
          title: "Server vs Client Components Deep-Dive",
          duration: "18 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8",
          youtubeId: "bMknfKXIFA8",
          notes: "Learn how React Server Components (RSC) run entirely on the server, producing zero-bundle-size client packages and enabling secure database access without exposing credentials.",
          isPublished: true
        },
        {
          id: 2,
          order: 2,
          title: "Streaming with Suspense & Loading Boundaries",
          duration: "24 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=843nec-IvW0",
          youtubeId: "843nec-IvW0",
          notes: "Master progressive SSR streaming using Suspense boundaries. Send instant skeleton chrome to the browser while heavy server queries stream in asynchronously.",
          isPublished: true
        },
        {
          id: 3,
          order: 3,
          title: "Server Actions & Optimistic Mutations",
          duration: "32 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=SqcY0GlETPk",
          youtubeId: "SqcY0GlETPk",
          notes: "Eliminate repetitive boilerplate REST endpoints by writing native async Server Actions with useOptimistic and useActionState.",
          isPublished: true
        },
        {
          id: 4,
          order: 4,
          title: "Route Handlers & Edge Runtime Middleware",
          duration: "28 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
          youtubeId: "w7ejDZ8SWv8",
          notes: "Implement high-performance Edge middleware for session token validation, geolocation routing, and rate limiting.",
          isPublished: true
        },
        {
          id: 5,
          order: 5,
          title: "Zero-Downtime Deployment & Caching",
          duration: "45 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=jS4aFq5-91M",
          youtubeId: "jS4aFq5-91M",
          notes: "Architect production deployment pipelines with ISR (Incremental Static Regeneration), Docker containers, and edge reverse proxies.",
          isPublished: true
        }
      ]
    },
    {
      id: "course-2",
      title: "Data Structures & Algorithmic Patterns",
      instructor: "NextGen Labs Algorithms Team",
      duration: "8h 15m",
      level: "Intermediate",
      category: "Competitive Programming",
      description: "Comprehensive competitive coding masterclass on two pointers, sliding window, monotonic stacks, and dynamic programming.",
      thumbnail: "/bvc-logo.png",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true,
      lessons: [
        {
          id: 1,
          order: 1,
          title: "Two-Pointer and Sliding Window Masterclass",
          duration: "35 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=On03HWe2tZM",
          youtubeId: "On03HWe2tZM",
          notes: "Master linear array reductions from O(n²) to O(n) using dynamic sliding window techniques for subarray sum and substring problems.",
          isPublished: true
        },
        {
          id: 2,
          order: 2,
          title: "Fast and Slow Pointers (Floyd's Cycle Detection)",
          duration: "25 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=gBTe7lFR3vc",
          youtubeId: "gBTe7lFR3vc",
          notes: "Understand the mathematical proof behind Tortoise and Hare algorithm for detecting cycles in linked lists and arrays.",
          isPublished: true
        },
        {
          id: 3,
          order: 3,
          title: "Monotonic Stacks & Next Greater Element",
          duration: "40 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=BBpAmxU_NQo",
          youtubeId: "BBpAmxU_NQo",
          notes: "Solve daily temperature, stock span, and largest rectangle in histogram problems using strictly increasing/decreasing monotonic stacks.",
          isPublished: true
        },
        {
          id: 4,
          order: 4,
          title: "Dynamic Programming: Memoization vs Tabulation",
          duration: "50 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
          youtubeId: "RBSGKlAvoiM",
          notes: "Master state transitions, base cases, and 1D/2D space optimizations across 0/1 knapsack and longest common subsequence.",
          isPublished: true
        }
      ]
    },
    {
      id: "course-3",
      title: "Cybersecurity & Web Exploitation Defense",
      instructor: "SecOps Core Group",
      duration: "6h 00m",
      level: "All Levels",
      category: "Information Security",
      description: "Hands-on penetration testing, threat modeling, CSRF tokens, and defensive cloud hardening.",
      thumbnail: "/bvc-logo.png",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true,
      lessons: [
        {
          id: 1,
          order: 1,
          title: "OWASP Top 10 Web Vulnerabilities Breakdown",
          duration: "30 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=WnN6dbos5u8",
          youtubeId: "WnN6dbos5u8",
          notes: "In-depth exploration of broken access control, cryptographic failures, and security misconfigurations in modern applications.",
          isPublished: true
        },
        {
          id: 2,
          order: 2,
          title: "JWT Authentication Vulnerabilities & Session Hardening",
          duration: "45 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=ciNHn38EyRc",
          youtubeId: "ciNHn38EyRc",
          notes: "Understand 'none' algorithm bypasses, key confusion attacks, and safe httpOnly Cookie token rotation strategies.",
          isPublished: true
        }
      ]
    },
    {
      id: "course-4",
      title: "System Design & Distributed Architectures",
      instructor: "Cloud Architecture Lead",
      duration: "7h 20m",
      level: "Advanced",
      category: "System Design",
      description: "Designing microservices for billions of requests: load balancing, consistent hashing, replication, and event streams.",
      thumbnail: "/bvc-logo.png",
      targetBranches: ["ALL"],
      targetSections: ["ALL"],
      isPublished: true,
      lessons: [
        {
          id: 1,
          order: 1,
          title: "Horizontal Scaling, Reverse Proxies & CDN Caching",
          duration: "40 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=m8Icp_Cid5o",
          youtubeId: "m8Icp_Cid5o",
          notes: "Learn layer-4 and layer-7 load balancing topologies, Anycast IP routing, and Edge CDN cache invalidation strategies.",
          isPublished: true
        },
        {
          id: 2,
          order: 2,
          title: "Database Sharding, Read Replicas & CQRS",
          duration: "55 mins",
          youtubeUrl: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
          youtubeId: "HXV3zeQKqGY",
          notes: "Design multi-region database sharding keys, handle replication lag, and decouple reads and writes with CQRS.",
          isPublished: true
        }
      ]
    }
  ],

  // 7. LSRW Activities
  lsrw: {
    listening: [
      {
        id: "lsrw-list-1",
        title: "Distributed Systems & Cloud Consensus",
        passage: "Modern cloud computing relies heavily on distributed consensus algorithms such as Raft and Paxos. These algorithms ensure that a cluster of computing nodes can agree on values even in the presence of faulty networks and server crashes. Microservices leverage these distributed registries for service discovery, load balancing, and zero-downtime rolling deployments.",
        audioSpeed: 1,
        youtubeUrl: "https://www.youtube.com/watch?v=m8Icp_Cid5o",
        youtubeId: "m8Icp_Cid5o",
        instructions: "Listen to the recorded technical explanation and answer the comprehension check.",
        questions: [
          {
            id: 1,
            q: "Which two consensus algorithms were highlighted in the passage?",
            options: ["SHA-256 and MD5", "Raft and Paxos", "Dijkstra and Bellman-Ford", "TCP and UDP"],
            correct: 1
          },
          {
            id: 2,
            q: "What do microservices leverage distributed registries for?",
            options: ["CSS compiling", "Service discovery and load balancing", "Hardware overclocking", "Graphic design"],
            correct: 1
          }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      }
    ],
    speaking: [
      {
        id: "lsrw-speak-1",
        title: "Microservices Scalability Presentation",
        prompt: "Distributed microservices provide resilience, scalability, and independent deployment cycles across diverse cloud environments.",
        instructions: "Read the technical prompt aloud clearly into your microphone to measure speech fluency, articulation, and pace.",
        timeLimitSec: 60,
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      }
    ],
    reading: [
      {
        id: "lsrw-read-1",
        title: "Zero-Trust Architecture Protocol",
        passage: "Zero Trust Architecture (ZTA) fundamentally assumes that an attacker is already present inside the network perimeter. Every request, regardless of origin, must be authenticated, authorized, and continuously validated before granting access to enterprise resources.",
        questions: [
          {
            id: 1,
            q: "What is the foundational premise of Zero Trust Architecture?",
            options: [
              "Internal networks are completely secure",
              "An attacker is already present inside the network perimeter",
              "Firewalls make passwords unnecessary",
              "Only mobile devices require authentication"
            ],
            correct: 1
          }
        ],
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      }
    ],
    writing: [
      {
        id: "lsrw-write-1",
        title: "Professional Incident Report / Postmortem",
        prompt: "Explain how an engineering team should respond to a high-severity production outage, conduct a blameless post-mortem, and prevent regressions.",
        instructions: "Write a structured technical explanation of at least 50-100 words. Address root-cause analysis, mitigation steps, and automated guardrails.",
        wordLimit: 300,
        targetBranches: ["ALL"],
        targetSections: ["ALL"],
        isPublished: true
      }
    ]
  },

  // Student Attempt History & Progress Tracking
  studentProgress: {
    // userId -> { solvedProblems: [], typingAttempts: [], courseProgress: {}, drillAttempts: [], lsrwSubmissions: [] }
  },

  lastUpdated: new Date().toISOString()
};

export function extractYoutubeId(url) {
  if (!url) return '';
  const clean = String(url).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;
  const match = clean.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/);
  return (match && match[2].length === 11) ? match[2] : clean;
}

export function getLearningHubStore() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const data = fs.readFileSync(STORE_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading learning hub store:', err);
  }
  // Initialize with default store
  saveLearningHubStore(INITIAL_STORE);
  return INITIAL_STORE;
}

export function saveLearningHubStore(store) {
  try {
    const toSave = {
      ...store,
      lastUpdated: new Date().toISOString()
    };
    fs.writeFileSync(STORE_FILE, JSON.stringify(toSave, null, 2), 'utf8');
    return toSave;
  } catch (err) {
    console.error('Error writing learning hub store:', err);
    throw err;
  }
}

// Student & Branch Visibility Check
export function isContentVisibleToStudent(item, studentBranch, studentSection) {
  if (!item) return false;
  if (!item.isPublished) return false;

  const targetBranches = (item.targetBranches || ["ALL"]).map(b => String(b).toUpperCase());
  const targetSections = (item.targetSections || ["ALL"]).map(s => String(s).toUpperCase());

  // Check branch
  const branchUpper = (studentBranch || "").toUpperCase();
  const branchMatches = targetBranches.includes("ALL") || 
                        targetBranches.some(b => b === branchUpper || branchUpper.includes(b));

  // Check section
  const sectionUpper = (studentSection || "").toUpperCase();
  const sectionMatches = targetSections.includes("ALL") || 
                         targetSections.some(s => s === sectionUpper || sectionUpper.includes(s) || s.includes(sectionUpper));

  return branchMatches && sectionMatches;
}
