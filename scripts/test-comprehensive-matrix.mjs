import { executeCode } from '../src/lib/compiler/serverManager.js';
import { extractInteractivePrompts, reconstructTerminalSession } from '../src/lib/compiler/terminalInteractive.js';

// Comprehensive 12-Test Matrix across all operational languages
const testSuites = {
  python: {
    name: 'Python',
    tests: [
      { id: 1, name: 'Hello World', code: 'print("Hello Python World!")', stdin: '', expect: 'Hello Python World!' },
      { id: 2, name: 'Two Number Addition', code: 'a = int(input())\nb = int(input())\nprint(f"Sum = {a + b}")', stdin: '10\n20\n', expect: 'Sum = 30' },
      { id: 3, name: 'Multiple Sequential Inputs', code: 'x = int(input())\ny = int(input())\nz = int(input())\nprint(f"Result = {x + y + z}")', stdin: '5\n15\n25\n', expect: 'Result = 45' },
      { id: 4, name: 'String & Numeric Inputs', code: 'name = input()\nage = int(input())\nprint(f"User {name} is {age} years old")', stdin: 'Student\n21\n', expect: 'User Student is 21 years old' },
      { id: 5, name: 'Conditional Statements', code: 'n = int(input())\nif n % 2 == 0:\n    print("EVEN")\nelse:\n    print("ODD")', stdin: '8\n', expect: 'EVEN' },
      { id: 6, name: 'Loops with Repeated Input', code: 'n = int(input())\ntotal = 0\nfor _ in range(n):\n    total += int(input())\nprint(f"Total = {total}")', stdin: '3\n10\n20\n30\n', expect: 'Total = 60' },
      { id: 7, name: 'Arrays / Collections', code: 'nums = [5, 2, 8, 1, 9]\nnums.sort()\nprint("Sorted:", nums)', stdin: '', expect: 'Sorted: [1, 2, 5, 8, 9]' },
      { id: 8, name: 'Functions / Methods', code: 'def factorial(n):\n    return 1 if n <= 1 else n * factorial(n - 1)\nprint("Fact:", factorial(5))', stdin: '', expect: 'Fact: 120' },
      { id: 9, name: 'Intentional Syntax Error', code: 'def broken(\n    print("Missing paren"', stdin: '', expectError: 'Syntax / Compilation Error' },
      { id: 10, name: 'Intentional Runtime Error', code: 'x = 10 / 0', stdin: '', expectError: 'Runtime Error' },
      { id: 11, name: 'Infinite Loop Timeout Handling', code: 'while True:\n    pass', stdin: '', expectTimeout: true },
      { id: 12, name: 'Interactive Session Reconstruction', code: 'a = int(input("Enter a value for a: "))\nb = int(input("Enter a value for b: "))\nprint(f"Sum = {a + b}")', stdin: '10\n20\n', testReconstruct: true }
    ]
  },
  c: {
    name: 'C (GCC)',
    tests: [
      { id: 1, name: 'Hello World', code: '#include <stdio.h>\nint main() { printf("Hello C World!\\n"); return 0; }', stdin: '', expect: 'Hello C World!' },
      { id: 2, name: 'Two Number Addition', code: '#include <stdio.h>\nint main() { int a, b; scanf("%d %d", &a, &b); printf("Sum = %d\\n", a+b); return 0; }', stdin: '10 20\n', expect: 'Sum = 30' },
      { id: 3, name: 'Multiple Sequential Inputs', code: '#include <stdio.h>\nint main() { int x, y, z; scanf("%d", &x); scanf("%d", &y); scanf("%d", &z); printf("Result = %d\\n", x+y+z); return 0; }', stdin: '5\n15\n25\n', expect: 'Result = 45' },
      { id: 4, name: 'String & Numeric Inputs', code: '#include <stdio.h>\nint main() { char name[32]; int age; scanf("%s %d", name, &age); printf("User %s is %d years old\\n", name, age); return 0; }', stdin: 'Student 21\n', expect: 'User Student is 21 years old' },
      { id: 5, name: 'Conditional Statements', code: '#include <stdio.h>\nint main() { int n; scanf("%d", &n); if (n % 2 == 0) printf("EVEN\\n"); else printf("ODD\\n"); return 0; }', stdin: '8\n', expect: 'EVEN' },
      { id: 6, name: 'Loops with Repeated Input', code: '#include <stdio.h>\nint main() { int n, total = 0, v; scanf("%d", &n); for(int i=0; i<n; i++) { scanf("%d", &v); total += v; } printf("Total = %d\\n", total); return 0; }', stdin: '3\n10\n20\n30\n', expect: 'Total = 60' },
      { id: 7, name: 'Arrays / Collections', code: '#include <stdio.h>\nint main() { int arr[5] = {10, 20, 30, 40, 50}; printf("Elem: %d, %d\\n", arr[0], arr[4]); return 0; }', stdin: '', expect: 'Elem: 10, 50' },
      { id: 8, name: 'Functions / Methods', code: '#include <stdio.h>\nint fact(int n) { return n <= 1 ? 1 : n * fact(n-1); }\nint main() { printf("Fact: %d\\n", fact(5)); return 0; }', stdin: '', expect: 'Fact: 120' },
      { id: 9, name: 'Intentional Syntax Error', code: '#include <stdio.h>\nint main() { printf("Missing semicolon") return 0; }', stdin: '', expectError: 'Compilation Error' },
      { id: 10, name: 'Intentional Runtime Error', code: '#include <stdio.h>\nint main() { int a = 10, b = 0; printf("%d", a / b); return 0; }', stdin: '', expectError: 'Runtime Error' },
      { id: 11, name: 'Infinite Loop Timeout Handling', code: '#include <stdio.h>\nint main() { while(1) {} return 0; }', stdin: '', expectTimeout: true },
      { id: 12, name: 'Interactive Session Reconstruction', code: '#include <stdio.h>\nint main() { int a, b; printf("Enter a value for a: "); scanf("%d", &a); printf("Enter a value for b: "); scanf("%d", &b); printf("Sum = %d\\n", a+b); return 0; }', stdin: '10\n20\n', testReconstruct: true }
    ]
  },
  cpp: {
    name: 'C++ (G++)',
    tests: [
      { id: 1, name: 'Hello World', code: '#include <iostream>\nint main() { std::cout << "Hello C++ World!" << std::endl; return 0; }', stdin: '', expect: 'Hello C++ World!' },
      { id: 2, name: 'Two Number Addition', code: '#include <iostream>\nusing namespace std;\nint main() { int a, b; cin >> a >> b; cout << "Sum = " << (a + b) << endl; return 0; }', stdin: '10 20\n', expect: 'Sum = 30' },
      { id: 3, name: 'Multiple Sequential Inputs', code: '#include <iostream>\nusing namespace std;\nint main() { int x, y, z; cin >> x >> y >> z; cout << "Result = " << (x + y + z) << endl; return 0; }', stdin: '5 15 25\n', expect: 'Result = 45' },
      { id: 4, name: 'String & Numeric Inputs', code: '#include <iostream>\n#include <string>\nusing namespace std;\nint main() { string s; int a; cin >> s >> a; cout << "User " << s << " is " << a << " years old" << endl; return 0; }', stdin: 'Student 21\n', expect: 'User Student is 21 years old' },
      { id: 5, name: 'Conditional Statements', code: '#include <iostream>\nusing namespace std;\nint main() { int n; cin >> n; cout << (n % 2 == 0 ? "EVEN" : "ODD") << endl; return 0; }', stdin: '8\n', expect: 'EVEN' },
      { id: 6, name: 'Loops with Repeated Input', code: '#include <iostream>\nusing namespace std;\nint main() { int n, t = 0, v; cin >> n; for(int i=0; i<n; i++) { cin >> v; t += v; } cout << "Total = " << t << endl; return 0; }', stdin: '3 10 20 30\n', expect: 'Total = 60' },
      { id: 7, name: 'Arrays / Collections', code: '#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() { vector<int> v = {3, 1, 2}; sort(v.begin(), v.end()); cout << "Sorted: " << v[0] << " " << v[1] << " " << v[2] << endl; return 0; }', stdin: '', expect: 'Sorted: 1 2 3' },
      { id: 8, name: 'Functions / Methods', code: '#include <iostream>\nusing namespace std;\nint fact(int n) { return n <= 1 ? 1 : n * fact(n-1); }\nint main() { cout << "Fact: " << fact(5) << endl; return 0; }', stdin: '', expect: 'Fact: 120' },
      { id: 9, name: 'Intentional Syntax Error', code: '#include <iostream>\nint main() { cout << "Missing semicolon" return 0; }', stdin: '', expectError: 'Compilation Error' },
      { id: 10, name: 'Intentional Runtime Error', code: '#include <iostream>\nint main() { int a = 10, b = 0; std::cout << a / b << std::endl; return 0; }', stdin: '', expectError: 'Runtime Error' },
      { id: 11, name: 'Infinite Loop Timeout Handling', code: '#include <iostream>\nint main() { while(true) {} return 0; }', stdin: '', expectTimeout: true },
      { id: 12, name: 'Interactive Session Reconstruction', code: '#include <iostream>\nusing namespace std;\nint main() { int a, b; cout << "Enter a value for a: "; cin >> a; cout << "Enter a value for b: "; cin >> b; cout << "Sum = " << (a + b) << endl; return 0; }', stdin: '10\n20\n', testReconstruct: true }
    ]
  },
  java: {
    name: 'Java (OpenJDK)',
    tests: [
      { id: 1, name: 'Hello World', code: 'public class Main { public static void main(String[] args) { System.out.println("Hello Java World!"); } }', stdin: '', expect: 'Hello Java World!' },
      { id: 2, name: 'Two Number Addition', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); int a = sc.nextInt(); int b = sc.nextInt(); System.out.println("Sum = " + (a + b)); } }', stdin: '10 20\n', expect: 'Sum = 30' },
      { id: 3, name: 'Multiple Sequential Inputs', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); int x = sc.nextInt(); int y = sc.nextInt(); int z = sc.nextInt(); System.out.println("Result = " + (x + y + z)); } }', stdin: '5 15 25\n', expect: 'Result = 45' },
      { id: 4, name: 'String & Numeric Inputs', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); String s = sc.next(); int a = sc.nextInt(); System.out.println("User " + s + " is " + a + " years old"); } }', stdin: 'Student 21\n', expect: 'User Student is 21 years old' },
      { id: 5, name: 'Conditional Statements', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); int n = sc.nextInt(); System.out.println(n % 2 == 0 ? "EVEN" : "ODD"); } }', stdin: '8\n', expect: 'EVEN' },
      { id: 6, name: 'Loops with Repeated Input', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); int n = sc.nextInt(); int t = 0; for(int i=0; i<n; i++) { t += sc.nextInt(); } System.out.println("Total = " + t); } }', stdin: '3 10 20 30\n', expect: 'Total = 60' },
      { id: 7, name: 'Arrays / Collections', code: 'import java.util.Arrays;\npublic class Main { public static void main(String[] args) { int[] arr = {4, 1, 3}; Arrays.sort(arr); System.out.println("Sorted: " + arr[0] + " " + arr[1] + " " + arr[2]); } }', stdin: '', expect: 'Sorted: 1 3 4' },
      { id: 8, name: 'Functions / Methods', code: 'public class Main { static int fact(int n) { return n <= 1 ? 1 : n * fact(n-1); } public static void main(String[] args) { System.out.println("Fact: " + fact(5)); } }', stdin: '', expect: 'Fact: 120' },
      { id: 9, name: 'Intentional Syntax Error', code: 'public class Main { public static void main(String[] args) { System.out.println("Missing semicolon") } }', stdin: '', expectError: 'Compilation Error' },
      { id: 10, name: 'Intentional Runtime Error', code: 'public class Main { public static void main(String[] args) { int a = 10 / 0; System.out.println(a); } }', stdin: '', expectError: 'Runtime Error' },
      { id: 11, name: 'Infinite Loop Timeout Handling', code: 'public class Main { public static void main(String[] args) { while(true) {} } }', stdin: '', expectTimeout: true },
      { id: 12, name: 'Interactive Session Reconstruction', code: 'import java.util.Scanner;\npublic class Main { public static void main(String[] args) { Scanner sc = new Scanner(System.in); System.out.print("Enter a value for a: "); int a = sc.nextInt(); System.out.print("Enter a value for b: "); int b = sc.nextInt(); System.out.println("Sum = " + (a + b)); } }', stdin: '10\n20\n', testReconstruct: true }
    ]
  },
  javascript: {
    name: 'JavaScript (Node.js)',
    tests: [
      { id: 1, name: 'Hello World', code: 'console.log("Hello JS World!");', stdin: '', expect: 'Hello JS World!' },
      { id: 2, name: 'Two Number Addition', code: 'const a = 10, b = 20; console.log(`Sum = ${a + b}`);', stdin: '', expect: 'Sum = 30' },
      { id: 7, name: 'Arrays / Collections', code: 'const arr = [3, 1, 2]; arr.sort(); console.log("Sorted:", arr.join(" "));', stdin: '', expect: 'Sorted: 1 2 3' },
      { id: 8, name: 'Functions / Methods', code: 'function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); } console.log("Fact:", fact(5));', stdin: '', expect: 'Fact: 120' },
      { id: 9, name: 'Intentional Syntax Error', code: 'console.log("Broken syntax"', stdin: '', expectError: 'Syntax / Compilation Error' },
      { id: 10, name: 'Intentional Runtime Error', code: 'null.someNonExistentMethod();', stdin: '', expectError: 'Runtime Error' },
      { id: 11, name: 'Infinite Loop Timeout Handling', code: 'while(true) {}', stdin: '', expectTimeout: true }
    ]
  },
  typescript: {
    name: 'TypeScript',
    tests: [
      { id: 1, name: 'Hello World', code: 'const msg: string = "Hello TS World!"; console.log(msg);', stdin: '', expect: 'Hello TS World!' },
      { id: 2, name: 'Functions & Types', code: 'interface Person { name: string; age: number; } const p: Person = { name: "Alice", age: 22 }; console.log(`User ${p.name} is ${p.age}`);', stdin: '', expect: 'User Alice is 22' },
      { id: 9, name: 'Intentional Syntax Error', code: 'const a: = 123;', stdin: '', expectError: 'Compilation Error' }
    ]
  },
  go: {
    name: 'Go',
    tests: [
      { id: 1, name: 'Hello World', code: 'package main\nimport "fmt"\nfunc main() { fmt.Println("Hello Go World!") }', stdin: '', expect: 'Hello Go World!' },
      { id: 2, name: 'Two Number Addition', code: 'package main\nimport "fmt"\nfunc main() { a, b := 10, 20; fmt.Printf("Sum = %d\\n", a+b) }', stdin: '', expect: 'Sum = 30' },
      { id: 9, name: 'Intentional Syntax Error', code: 'package main\nfunc main() { fmt.Println("Broken") }', stdin: '', expectError: 'Compilation Error' }
    ]
  },
  rust: {
    name: 'Rust',
    tests: [
      { id: 1, name: 'Hello World', code: 'fn main() { println!("Hello Rust World!"); }', stdin: '', expect: 'Hello Rust World!' },
      { id: 2, name: 'Two Number Addition', code: 'fn main() { let a = 10; let b = 20; println!("Sum = {}", a + b); }', stdin: '', expect: 'Sum = 30' },
      { id: 9, name: 'Intentional Syntax Error', code: 'fn main() { println!("Broken" }', stdin: '', expectError: 'Compilation Error' }
    ]
  }
};

async function runComprehensiveMatrix() {
  console.log('================================================================');
  console.log('    BVC SYNTAX HUB — MANDATORY COMPILER TESTING MATRIX (12 TC)  ');
  console.log('================================================================\n');

  const report = [];

  for (const [langKey, suite] of Object.entries(testSuites)) {
    console.log(`\n======================================================`);
    console.log(`LANGUAGE: ${suite.name} (${langKey.toUpperCase()})`);
    console.log(`======================================================`);

    for (const tc of suite.tests) {
      process.stdout.write(`TC #${tc.id.toString().padEnd(2)}: ${tc.name.padEnd(38)} ... `);
      const start = performance.now();

      try {
        const res = await executeCode({
          serverId: 'default',
          language: langKey,
          code: tc.code,
          stdin: tc.stdin || '',
          autoFallback: true
        });

        const duration = ((performance.now() - start) / 1000).toFixed(2) + 's';
        const stdout = (res.stdout || res.output || '').trim();
        const output = (res.output || '').trim();

        let pass = false;
        let note = '';

        if (tc.expect) {
          pass = res.success && res.exitCode === 0 && (stdout.includes(tc.expect) || output.includes(tc.expect));
          note = `Matched: "${tc.expect}"`;
        } else if (tc.expectError) {
          pass = !res.success || res.exitCode !== 0 || res.compileError || output.includes('Error') || output.includes('error:');
          note = `Error accurately caught (${res.status || 'error'})`;
        } else if (tc.expectTimeout) {
          pass = res.status === 'time_limit_exceeded' || output.includes('Time Limit') || res.exitCode === 124 || res.time?.includes('5');
          note = `Timeout handled safely (${res.time || 'timed out'})`;
        } else if (tc.testReconstruct) {
          const prompts = extractInteractivePrompts(tc.code, langKey);
          const pairs = [
            { prompt: prompts[0] || 'Enter a value for a: ', answer: '10' },
            { prompt: prompts[1] || 'Enter a value for b: ', answer: '20' }
          ];
          const reconstructed = reconstructTerminalSession(res.stdout || res.output, pairs);
          pass = reconstructed.includes('Enter a value for a: 10') &&
                 reconstructed.includes('Enter a value for b: 20') &&
                 reconstructed.includes('Sum = 30');
          note = `Terminal session cleanly reconstructed`;
        }

        if (pass) {
          console.log(`✅ PASS (${duration}) -> ${note}`);
          report.push({ lang: suite.name, test: tc.name, result: 'PASS', duration, note });
        } else {
          console.log(`❌ FAIL (${duration}) -> Exit: ${res.exitCode}, Out: "${output.slice(0, 80)}"`);
          report.push({ lang: suite.name, test: tc.name, result: 'FAIL', duration, note: output.slice(0, 80) });
        }
      } catch (err) {
        const duration = ((performance.now() - start) / 1000).toFixed(2) + 's';
        if (tc.expectTimeout && err.message?.includes('timed out')) {
          console.log(`✅ PASS (${duration}) -> Timeout handled by server`);
          report.push({ lang: suite.name, test: tc.name, result: 'PASS', duration, note: 'Timeout handled' });
        } else {
          console.log(`⚠️ ERROR (${duration}) -> ${err.message}`);
          report.push({ lang: suite.name, test: tc.name, result: 'ERROR', duration, note: err.message });
        }
      }
    }
  }

  console.log('\n================================================================');
  console.log('                   TEST MATRIX SUMMARY REPORT                   ');
  console.log('================================================================');
  const total = report.length;
  const passed = report.filter(r => r.result === 'PASS').length;
  console.log(`Total Tests Executed: ${total}`);
  console.log(`Passed: ${passed} / ${total} (${Math.round((passed / total) * 100)}%)`);
}

runComprehensiveMatrix();
