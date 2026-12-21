import { executeCEJudge } from './ceJudgeAdapter.js';
import { executeGodbolt } from './godboltAdapter.js';
import { executeWandbox } from './wandboxAdapter.js';
import { executeCodapi } from './codapiAdapter.js';
import { executeLocalCode, isLocalExecutionSupported } from '../localRunner.js';

/**
 * Safely parses JSON from an external compiler API response so empty or HTML bodies
 * yield a descriptive provider error instead of raw JSON SyntaxError.
 */
export async function safeParseJsonResponse(res, providerName) {
  const rawText = await res.text().catch(() => '');
  if (!rawText || !rawText.trim()) {
    throw new Error(`${providerName} returned an empty response (HTTP ${res.status}).`);
  }
  try {
    return JSON.parse(rawText);
  } catch {
    throw new Error(`${providerName} returned invalid non-JSON response (HTTP ${res.status}).`);
  }
}

/**
 * Shared resilient cloud failover helper used when a server's primary endpoint is unavailable
 * or does not natively support piped stdin / a specific runtime.
 */
export async function executeWithClusterFallback(
  code,
  langKey,
  stdin = '',
  { timeoutMs = 15000, exclude = [], serverId = 'default', serverName = 'Default Server', enginePrefix = serverName } = {}
) {
  const hasStdin = Boolean(stdin && stdin.trim().length > 0);
  const errors = [];

  const runners = [
    { id: 'godbolt', label: 'Compiler Explorer Node', fn: () => executeGodbolt(code, langKey, stdin, { timeoutMs }) },
    { id: 'ce_judge', label: 'CE.Judge Node', fn: () => executeCEJudge(code, langKey, stdin, { timeoutMs: Math.min(timeoutMs, 10000) }) },
    { id: 'wandbox', label: 'Wandbox Node', fn: () => executeWandbox(code, langKey, stdin, { timeoutMs }) },
    ...(isLocalExecutionSupported(langKey)
      ? [{ id: 'local', label: 'Host Native Sandbox', fn: () => executeLocalCode(code, langKey, stdin, { timeoutMs: Math.min(timeoutMs, 7000) }) }]
      : []),
    ...(!hasStdin
      ? [{ id: 'codapi', label: 'Codapi Micro-VM', fn: () => executeCodapi(code, langKey, stdin, { timeoutMs: 10000 }) }]
      : []),
  ];

  for (const runner of runners) {
    if (exclude.includes(runner.id)) continue;
    try {
      const res = await runner.fn();
      return {
        ...res,
        serverId,
        serverName,
        engineDetail: `${enginePrefix} (${runner.label})`,
      };
    } catch (err) {
      errors.push(`${runner.id}: ${err.message}`);
    }
  }

  throw new Error(`${serverName} execution failed: ${errors[0] || 'All execution nodes unavailable.'}`);
}
