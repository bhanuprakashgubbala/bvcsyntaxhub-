const http = require('http');
const { extractInteractivePrompts, reconstructTerminalSession } = require('../src/lib/compiler/terminalInteractive');

const testCases = [
  {
    lang: 'c',
    code: `#include <stdio.h>
int main() {
    int a, b;
    printf("Enter a value for a: ");
    scanf("%d", &a);
    printf("Enter a value for b: ");
    scanf("%d", &b);
    printf("Sum = %d\\n", a+b);
    return 0;
}`,
    stdin: '10\n20\n'
  },
  {
    lang: 'cpp',
    code: `#include <iostream>
using namespace std;
int main() {
    int a, b;
    cout << "Enter a value for a: ";
    cin >> a;
    cout << "Enter a value for b: ";
    cin >> b;
    cout << "Sum = " << (a + b) << endl;
    return 0;
}`,
    stdin: '10\n20\n'
  },
  {
    lang: 'python',
    code: `a = int(input("Enter a value for a: "))
b = int(input("Enter a value for b: "))
print(f"Sum = {a + b}")`,
    stdin: '10\n20\n'
  },
  {
    lang: 'java',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter a value for a: ");
        int a = sc.nextInt();
        System.out.print("Enter a value for b: ");
        int b = sc.nextInt();
        System.out.println("Sum = " + (a + b));
    }
}`,
    stdin: '10\n20\n'
  }
];

async function runTest(tc) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      language: tc.lang,
      code: tc.code,
      stdin: tc.stdin,
      server: 'default',
      autoFallback: true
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
          const rawStdout = data.run?.stdout || data.output || data.stdout || '';
          const prompts = extractInteractivePrompts(tc.code, tc.lang);
          const pairs = [
            { prompt: prompts[0], answer: '10' },
            { prompt: prompts[1], answer: '20' }
          ];
          const reconstructed = reconstructTerminalSession(rawStdout, pairs);
          resolve({
            lang: tc.lang,
            status: data.exitCode === 0 && data.success ? 'PASS' : 'FAIL',
            exitCode: data.exitCode,
            engine: data.engine || data.serverName,
            reconstructed: reconstructed.trim()
          });
        } catch (err) {
          resolve({ lang: tc.lang, status: 'ERROR', message: err.message, body });
        }
      });
    });

    req.on('error', err => resolve({ lang: tc.lang, status: 'NETWORK_ERROR', message: err.message }));
    req.write(payload);
    req.end();
  });
}

async function runAll() {
  console.log('Starting interactive compilation tests for C, C++, Python, and Java...');
  for (const tc of testCases) {
    const result = await runTest(tc);
    console.log(`\n================== [ ${result.lang.toUpperCase()} RESULT ] ==================`);
    console.log(`Status: ${result.status} (Exit Code: ${result.exitCode})`);
    console.log(`Engine: ${result.engine}`);
    console.log(`Terminal Session Output:`);
    console.log(result.reconstructed);
  }
}

runAll();
