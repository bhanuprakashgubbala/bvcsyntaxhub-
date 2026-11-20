import { executeCode } from '../src/lib/compiler/serverManager.js';

const servers = ['default', 'ce_judge', 'codapi', 'jdoodle', 'onlinecompiler'];
const languages = ['c', 'cpp', 'java', 'python', 'javascript'];

async function testServerMatrix() {
  console.log('=== MULTI-SERVER ARCHITECTURE VERIFICATION ===\n');

  for (const s of servers) {
    console.log(`\n========================================`);
    console.log(`SERVER: ${s.toUpperCase()}`);
    console.log(`========================================`);

    for (const lang of languages) {
      let code = '';
      if (lang === 'c') code = '#include <stdio.h>\nint main() { printf("OK C\\n"); return 0; }';
      if (lang === 'cpp') code = '#include <iostream>\nint main() { std::cout << "OK CPP" << std::endl; return 0; }';
      if (lang === 'java') code = 'public class Main { public static void main(String[] args) { System.out.println("OK Java"); } }';
      if (lang === 'python') code = 'print("OK Python")';
      if (lang === 'javascript') code = 'console.log("OK JS");';

      try {
        const res = await executeCode({
          serverId: s,
          language: lang,
          code,
          stdin: '',
          autoFallback: false
        });

        const stdout = (res.stdout || res.output || '').trim();
        const ok = res.success && res.exitCode === 0;
        console.log(`[${s}] ${lang.padEnd(10)}: ${ok ? '✅ PASS' : '❌ FAIL'} | Exit: ${res.exitCode} | Engine: ${res.engineDetail || res.usedServerName} | Out: "${stdout.replace(/\n/g, ' ')}"`);
      } catch (err) {
        console.log(`[${s}] ${lang.padEnd(10)}: ⚠️ ERROR -> ${err.message}`);
      }
    }
  }
}

testServerMatrix();
