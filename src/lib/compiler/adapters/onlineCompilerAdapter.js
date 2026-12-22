import crypto from 'crypto';
import { normalizeJavaCode } from '../constants.js';

/**
 * OnlineCompiler.io Synchronous API Adapter
 * Endpoint: POST https://api.onlinecompiler.io/api/run-code-sync/
 * Auth: Authorization: <ONLINECOMPILER_API_KEY>
 * Payload: { compiler, code, input }
 */
const ONLINECOMPILER_MAP = {
  python: 'python-3.14',
  py: 'python-3.14',
  '1002': 'python-3.14',

  c: 'gcc-c',
  '1001': 'gcc-c',

  cpp: 'gcc-cpp',
  'c++': 'gcc-cpp',
  '1004': 'gcc-cpp',

  java: 'openjdk-java',
  '1003': 'openjdk-java',

  javascript: 'nodejs',
  js: 'nodejs',
  '1005': 'nodejs',

  typescript: 'typescript',
  ts: 'typescript',
  '1009': 'typescript',

  go: 'go',
  '1012': 'go',

  rust: 'rust',
};

export async function executeOnlineCompiler(code, langKey, stdin = '', { timeoutMs = 20000 } = {}) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const compiler = ONLINECOMPILER_MAP[langKey] || langKey;
  const processedCode = (langKey === 'java' || langKey === '1003') ? normalizeJavaCode(code) : code;
  const apiKey = process.env.ONLINECOMPILER_API_KEY?.trim() || process.env.ONLINECOMPILER_IO_API_KEY?.trim();

  if (!apiKey) {
    throw new Error('Compiler API key (ONLINECOMPILER_API_KEY) is not configured on the server.');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch('https://api.onlinecompiler.io/api/run-code-sync/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiKey,
      },
      body: JSON.stringify({
        compiler,
        code: processedCode,
        input: stdin ?? '',
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      console.warn(`[OnlineCompiler req=${requestId}] Timeout after ${timeoutMs}ms (compiler=${compiler})`);
      throw new Error(`Compiler timed out after ${timeoutMs / 1000}s. Please try again.`);
    }
    console.warn(`[OnlineCompiler req=${requestId}] Network error (compiler=${compiler}): ${err.message}`);
    throw new Error('Compiler service is temporarily unavailable. Your code is safe. Please try again shortly.');
  } finally {
    clearTimeout(timeoutId);
  }

  const rawText = await res.text().catch(() => '');

  if (!res.ok) {
    const isHtml = /<!doctype html|<html/i.test(rawText);
    console.warn(`[OnlineCompiler req=${requestId}] HTTP ${res.status} (compiler=${compiler}, html=${isHtml})`);
    if (res.status === 401 || res.status === 403) {
      throw new Error('Compiler authentication failed. Please verify ONLINECOMPILER_API_KEY.');
    }
    if (res.status === 429) {
      throw new Error('Compiler rate limit reached. Please wait a moment and try again.');
    }
    if (res.status >= 500 || isHtml) {
      throw new Error('Compiler service is temporarily unavailable. Your code is safe. Please try again shortly.');
    }
    throw new Error(`Compiler HTTP ${res.status}: ${rawText.slice(0, 200) || 'Execution failed.'}`);
  }

  let data;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    console.warn(`[OnlineCompiler req=${requestId}] Non-JSON response (compiler=${compiler})`);
    throw new Error('Compiler service returned an invalid response. Please try again.');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Compiler service returned an empty response.');
  }

  const stdout = data.stdout ?? data.output ?? '';
  const stderr = data.stderr ?? data.error ?? '';
  const compileError = data.compile_output ?? data.compileError ?? '';
  const hasExitCode = typeof data.exit_code === 'number' || typeof data.exitCode === 'number';
  const exitCode = typeof data.exit_code === 'number'
    ? data.exit_code
    : (typeof data.exitCode === 'number' ? data.exitCode : (stderr || compileError ? 1 : 0));
  const isSuccess = hasExitCode ? exitCode === 0 : !(stderr || compileError);

  const combinedErr = [compileError, stderr].filter(Boolean).join('\n');
  let outputText = '';
  if (!isSuccess && combinedErr) {
    outputText = stdout ? `${stdout}\n${combinedErr}` : combinedErr;
  } else if (stdout !== '') {
    outputText = stdout;
  } else {
    outputText = 'Program executed with no console output (exit code 0).';
  }

  return {
    serverId: 'onlinecompiler',
    serverName: 'OnlineCompiler',
    success: isSuccess,
    stdout,
    stderr: combinedErr,
    compileError,
    output: outputText,
    exitCode,
    time: data.time || (data.executionTime ? `${data.executionTime}s` : undefined),
    memory: data.memory ? `${data.memory} KB` : undefined,
    status: isSuccess ? 'success' : (compileError ? 'compilation_error' : 'runtime_error'),
    engineDetail: `OnlineCompiler (${compiler})`,
  };
}
