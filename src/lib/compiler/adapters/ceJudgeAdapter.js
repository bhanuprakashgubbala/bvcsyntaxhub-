import crypto from 'crypto';
import { JUDGE0_LANGUAGE_IDS, normalizeJavaCode } from '../constants.js';

const UNAVAILABLE_MESSAGE =
  'Compiler service is temporarily unavailable. Your code is safe. Please try again shortly.';

/**
 * Server 5: CE.Judge Server Adapter
 * Binary-safe, base64-encoded execution against Judge0 CE (configurable via JUDGE0_HOST).
 * Supports C (GCC), C++ (G++), Java (OpenJDK), Python, JavaScript (Node.js), Go, Rust.
 */
export async function executeCEJudge(code, langKey, stdin = '', { timeoutMs = 15000 } = {}) {
  const requestId = crypto.randomUUID().slice(0, 8);
  const languageId = JUDGE0_LANGUAGE_IDS[langKey];
  if (!languageId) {
    throw new Error(`CE.Judge Server does not support language key '${langKey}'.`);
  }

  let processedCode = code;
  if (langKey === 'java' || langKey === '1003') {
    processedCode = normalizeJavaCode(processedCode);
  }

  const rapidApiKey = process.env.JUDGE0_API_KEY?.trim();
  const isRapidApi = rapidApiKey && rapidApiKey !== 'paste_your_rapidapi_key_here';

  const baseHost = (process.env.JUDGE0_HOST || 'https://ce.judge0.com').trim().replace(/\/$/, '');
  let url = `${baseHost}/submissions?base64_encoded=true&wait=true`;
  const headers = { 'Content-Type': 'application/json' };

  if (isRapidApi) {
    url = 'https://judge0-ce.p.rapidapi.com/submissions?base64_encoded=true&wait=true';
    headers['x-rapidapi-key'] = rapidApiKey;
    headers['x-rapidapi-host'] = 'judge0-ce.p.rapidapi.com';
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source_code: Buffer.from(processedCode, 'utf8').toString('base64'),
        language_id: languageId,
        stdin: Buffer.from(stdin || '', 'utf8').toString('base64'),
      }),
      signal: controller.signal,
    });
  } catch (netErr) {
    if (netErr.name === 'AbortError') {
      console.warn(`[CE.Judge req=${requestId}] Timeout after ${timeoutMs}ms (lang=${langKey})`);
      throw new Error(UNAVAILABLE_MESSAGE);
    }
    console.warn(`[CE.Judge req=${requestId}] Network error (lang=${langKey}): ${netErr.message}`);
    throw new Error(UNAVAILABLE_MESSAGE);
  } finally {
    clearTimeout(timeoutId);
  }

  const rawText = await res.text().catch(() => '');

  if (!res.ok) {
    const isGatewayError = res.status === 502 || res.status === 503 || res.status === 504;
    const isHtml = /<!doctype html|<html/i.test(rawText);
    console.warn(
      `[CE.Judge req=${requestId}] HTTP ${res.status} (lang=${langKey}, html=${isHtml})`
    );
    if (isGatewayError || isHtml) {
      throw new Error(UNAVAILABLE_MESSAGE);
    }
    throw new Error(`CE.Judge HTTP ${res.status}: ${rawText.slice(0, 200) || 'Compiler error.'}`);
  }

  let data;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    console.warn(`[CE.Judge req=${requestId}] Non-JSON 2xx response (lang=${langKey})`);
    throw new Error(UNAVAILABLE_MESSAGE);
  }

  if (!data || typeof data !== 'object') {
    throw new Error(UNAVAILABLE_MESSAGE);
  }

  const stdout = data.stdout ? Buffer.from(data.stdout, 'base64').toString('utf8') : '';
  const stderr = data.stderr ? Buffer.from(data.stderr, 'base64').toString('utf8') : '';
  const compileOutput = data.compile_output ? Buffer.from(data.compile_output, 'base64').toString('utf8') : '';
  const message = data.message ? Buffer.from(data.message, 'base64').toString('utf8') : '';
  const statusId = data.status?.id || 0;
  const isSuccess = statusId === 3;
  const isCompilationError = statusId === 6;
  const isTimeout = statusId === 5;

  let executionStatus = 'success';
  if (isCompilationError) executionStatus = 'compilation_error';
  else if (isTimeout) executionStatus = 'time_limit_exceeded';
  else if (!isSuccess) executionStatus = 'runtime_error';

  let outputText = '';
  if (isCompilationError) {
    outputText = `Compilation Error:\n${compileOutput || stderr || 'Compilation failed.'}`;
  } else if (isTimeout) {
    outputText = `Time Limit Exceeded (Execution exceeded time limit)\n${stdout ? `Partial stdout:\n${stdout}` : ''}`;
  } else if (stderr && !isSuccess) {
    outputText = stdout ? `${stdout}\nRuntime Error:\n${stderr}` : `Runtime Error:\n${stderr}`;
  } else if (stderr) {
    outputText = stdout || stderr;
  } else if (!isSuccess) {
    outputText = stdout
      ? `${stdout}\nExecution Error: ${data.status?.description || message || 'Error'}`
      : `Execution Error: ${data.status?.description || message || 'Error'}`;
  } else {
    outputText = stdout !== '' ? stdout : 'Program executed with no console output (exit code 0).';
  }

  return {
    serverId: 'ce_judge',
    serverName: 'CE.Judge Server',
    success: isSuccess,
    stdout,
    stderr: stderr || (!isSuccess && statusId !== 3 ? (data.status?.description || message) : ''),
    compileError: isCompilationError ? compileOutput : '',
    output: outputText,
    exitCode: isSuccess ? 0 : (data.exit_code ?? (isCompilationError ? 1 : isTimeout ? 124 : 1)),
    time: data.time ? `${data.time}s` : undefined,
    memory: data.memory ? `${data.memory} KB` : undefined,
    status: executionStatus,
    engineDetail: `Judge0 CE - ${data.status?.description || 'Active'}`,
  };
}
