import { normalizeJavaCode } from '../constants.js';
import { safeParseJsonResponse } from './cloudFallback.js';

/**
 * Wandbox Execution Adapter
 * Supports C (gcc-head-c), C++ (gcc-head), TypeScript, Go, Rust with stdin piping.
 */
const WANDBOX_HEAD_COMPILERS = {
  c: 'gcc-head-c',
  '1001': 'gcc-head-c',
  cpp: 'gcc-head',
  'c++': 'gcc-head',
  '1004': 'gcc-head',
  typescript: 'typescript-5.6.2',
  ts: 'typescript-5.6.2',
  '1009': 'typescript-5.6.2',
};

export async function executeWandbox(code, langKey, stdin = '', { timeoutMs = 15000 } = {}) {
  const compiler = WANDBOX_HEAD_COMPILERS[String(langKey).toLowerCase()];
  if (!compiler) {
    throw new Error(`Wandbox adapter does not support '${langKey}'.`);
  }

  let processedCode = code;
  if (langKey === 'java' || langKey === '1003') {
    // Wandbox stores source as prog.java, so top-level class cannot be declared public
    processedCode = normalizeJavaCode(processedCode).replace(/\bpublic\s+class\s+Main\b/g, 'class Main');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler,
        code: processedCode,
        stdin: stdin || '',
      }),
      signal: controller.signal,
    });
  } catch (netErr) {
    clearTimeout(timeoutId);
    if (netErr.name === 'AbortError') {
      throw new Error(`Wandbox timed out after ${timeoutMs / 1000}s.`);
    }
    throw new Error(`Wandbox connection failed: ${netErr.message}`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    throw new Error(`Wandbox HTTP ${res.status}`);
  }

  const data = await safeParseJsonResponse(res, 'Wandbox');
  const compilerErr = data.compiler_error || data.compiler_message || '';
  const programErr = data.program_error || '';
  const stdout = data.program_output || '';
  const exitCode = data.status !== undefined ? parseInt(data.status, 10) : (compilerErr ? 1 : 0);

  // Detect infrastructure OCI container errors so failover can rescue cleanly
  if (
    compilerErr.includes('OCI runtime error') ||
    programErr.includes('OCI runtime error') ||
    compilerErr.includes('Resource temporarily unavailable') ||
    programErr.includes('Resource temporarily unavailable')
  ) {
    throw new Error(`Wandbox container busy: ${(compilerErr || programErr).trim()}`);
  }

  const isCompileError = Boolean(compilerErr && !stdout && exitCode !== 0);
  const isSuccess = exitCode === 0 && !isCompileError;

  let status = 'success';
  let outputText = '';

  if (isCompileError) {
    status = 'compilation_error';
    outputText = `❌ Compilation Error:\n${compilerErr}`;
  } else if (!isSuccess) {
    status = 'runtime_error';
    const errDetails = programErr || compilerErr || `Process exited with code ${exitCode}`;
    outputText = stdout ? `${stdout}\n❌ Runtime Error:\n${errDetails}` : `❌ Runtime Error:\n${errDetails}`;
  } else {
    outputText = stdout !== '' ? stdout : '✅ Program executed with no console output (exit code 0).';
  }

  return {
    serverId: 'wandbox',
    serverName: 'Wandbox Compiler Node',
    success: isSuccess,
    stdout,
    stderr: isCompileError ? compilerErr : programErr,
    compileError: isCompileError ? compilerErr : '',
    output: outputText,
    exitCode,
    status,
    engineDetail: `Wandbox (${compiler})`,
  };
}
