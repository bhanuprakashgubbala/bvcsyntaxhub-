import { normalizeJavaCode } from '../constants.js';
import { safeParseJsonResponse } from './cloudFallback.js';

/**
 * Compiler Explorer (Godbolt) Execution Adapter
 * Supports C (cg141), C++ (g141), Java (java2102), Python (python312), Rust (r1820)
 * with full stdin support and clear compile vs runtime separation.
 */
const GODBOLT_COMPILERS = {
  c: 'cg141',
  '1001': 'cg141',
  cpp: 'g141',
  'c++': 'g141',
  '1004': 'g141',
  java: 'java2102',
  '1003': 'java2102',
  python: 'python312',
  py: 'python312',
  '1002': 'python312',
  rust: 'r1820',
};

export async function executeGodbolt(code, langKey, stdin = '', { timeoutMs = 15000 } = {}) {
  const compilerId = GODBOLT_COMPILERS[String(langKey).toLowerCase()];
  if (!compilerId) {
    throw new Error(`Godbolt does not support language '${langKey}'.`);
  }

  let processedCode = code;
  if (langKey === 'java' || langKey === '1003') {
    processedCode = normalizeJavaCode(processedCode);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(`https://godbolt.org/api/compiler/${compilerId}/compile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        source: processedCode,
        options: {
          compilerOptions: { executorRequest: true },
          executeParameters: { args: [], stdin: stdin || '' },
        },
      }),
      signal: controller.signal,
    });
  } catch (netErr) {
    clearTimeout(timeoutId);
    if (netErr.name === 'AbortError') {
      throw new Error(`Godbolt timed out after ${timeoutMs / 1000}s.`);
    }
    throw new Error(`Godbolt connection failed: ${netErr.message}`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    throw new Error(`Godbolt HTTP ${res.status}`);
  }

  const data = await safeParseJsonResponse(res, 'Godbolt');
  const stripAnsi = (s) => s.replace(/\x1B\[[0-9;?]*[ -/]*[@-~]/g, '');
  const joinLines = (arr) => (Array.isArray(arr) ? stripAnsi(arr.map((x) => x.text ?? '').join('\n')) : '');

  const buildErr = joinLines(data.buildResult?.stderr);
  const buildCode = data.buildResult?.code ?? 0;
  const isCompileError = Boolean(
    data.didExecute === false && (buildCode !== 0 || buildErr.trim().length > 0)
  );

  const stdout = joinLines(data.stdout);
  const stderr = joinLines(data.stderr);
  const exitCode = data.code ?? (isCompileError ? 1 : 0);
  const isSuccess = !isCompileError && data.didExecute !== false && exitCode === 0;

  let outputText = '';
  let status = 'success';

  if (isCompileError) {
    status = 'compilation_error';
    outputText = `❌ Compilation Error:\n${buildErr || stderr || 'Compilation failed.'}`;
  } else if (!isSuccess) {
    status = 'runtime_error';
    const runtimeDetails = stderr || buildErr || `Process exited with code ${exitCode}`;
    outputText = stdout ? `${stdout}\n❌ Runtime Error:\n${runtimeDetails}` : `❌ Runtime Error:\n${runtimeDetails}`;
  } else if (stderr && !stdout) {
    outputText = stderr;
  } else {
    outputText = stdout !== '' ? stdout : '✅ Program executed with no console output (exit code 0).';
  }

  return {
    serverId: 'godbolt',
    serverName: 'Cloud Compiler Cluster',
    success: isSuccess,
    stdout,
    stderr: isCompileError ? buildErr : stderr,
    compileError: isCompileError ? (buildErr || 'Compilation failed.') : '',
    output: outputText,
    exitCode: isCompileError ? (buildCode || 1) : exitCode,
    time: data.execTime ? `${(data.execTime / 1000).toFixed(3)}s` : undefined,
    status,
    engineDetail: `Compiler Explorer (${compilerId})`,
  };
}
