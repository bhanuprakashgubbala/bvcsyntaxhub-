const http = require('http');

const servers = ['default', 'ce_judge', 'codapi', 'jdoodle', 'onlinecompiler'];
const languages = [
  { id: 'python', name: 'Python', code: 'print("Hello Python")', expected: 'Hello Python' },
  { id: 'c', name: 'C', code: '#include <stdio.h>\nint main() { printf("Hello C\\n"); return 0; }', expected: 'Hello C' },
  { id: 'cpp', name: 'C++', code: '#include <iostream>\nint main() { std::cout << "Hello C++" << std::endl; return 0; }', expected: 'Hello C++' },
  { id: 'java', name: 'Java', code: 'public class Main { public static void main(String[] args) { System.out.println("Hello Java"); } }', expected: 'Hello Java' },
  { id: 'javascript', name: 'JavaScript', code: 'console.log("Hello JavaScript");', expected: 'Hello JavaScript' },
  { id: 'typescript', name: 'TypeScript', code: 'const msg: string = "Hello TypeScript"; console.log(msg);', expected: 'Hello TypeScript' },
  { id: 'go', name: 'Go', code: 'package main\nimport "fmt"\nfunc main() { fmt.Println("Hello Go") }', expected: 'Hello Go' },
  { id: 'rust', name: 'Rust', code: 'fn main() { println!("Hello Rust"); }', expected: 'Hello Rust' }
];

async function callCompile(server, lang, code, stdin = '') {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      language: lang,
      code: code,
      stdin: stdin,
      server: server,
      autoFallback: false // test each server directly first!
    });

    const req = http.request('http://localhost:3000/api/compile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const data = JSON.parse(body);
          resolve({ ok: true, status: res.statusCode, data });
        } catch (e) {
          resolve({ ok: false, status: res.statusCode, error: e.message, body });
        }
      });
    });

    req.on('error', (err) => {
      resolve({ ok: false, error: err.message });
    });

    req.setTimeout(25000, () => {
      req.destroy();
      resolve({ ok: false, error: 'TIMEOUT_25S' });
    });

    req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('====================================================');
  console.log('   BVC SYNTAX HUB - COMPILER SERVERS HEALTH CHECK   ');
  console.log('====================================================\n');

  for (const s of servers) {
    console.log(`\n--- TESTING SERVER: [${s}] ---`);
    for (const l of languages) {
      process.stdout.write(`Testing ${l.id.padEnd(12)} on [${s}]... `);
      const res = await callCompile(s, l.id, l.code);
      if (!res.ok) {
        console.log(`❌ ERROR: ${res.error}`);
      } else {
        const d = res.data;
        const stdout = (d.run?.stdout || d.output || d.stdout || '').trim();
        const success = d.exitCode === 0 && d.success && stdout.includes(l.expected);
        if (success) {
          console.log(`✅ PASS (${d.executionTime || '0.1s'}) [${d.engine || d.serverName}] -> Output: "${stdout}"`);
        } else {
          console.log(`⚠️ FAIL (Exit: ${d.exitCode}, Success: ${d.success}) -> ${d.compileError || d.error || d.stderr || stdout}`);
        }
      }
    }
  }
}

run();
