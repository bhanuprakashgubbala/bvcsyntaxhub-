/**
 * Interactive Terminal Stdin Extraction & Session Reconstructor
 * BVCEC Pro Code Space Engine
 * 
 * Supports interactive sequential prompt handling (printf/scanf in C/C++, input() in Python, Scanner in Java)
 * ensuring student prompts and inputs appear in the unified output console seamlessly.
 */

export function extractInteractivePrompts(code, language) {
  if (!code || typeof code !== 'string') return [];
  const prompts = [];
  const lang = (language || 'c').toLowerCase();

  // Helper to clean prompt strings
  const cleanStr = (s) => s.replace(/\\n/g, '').replace(/[\r\n]+/g, ' ').trimEnd();

  if (lang === 'c' || lang === 'cpp') {
    // 1. Check for printf(...) or std::cout << "..." with actual prompt text
    const printfRegex = /printf\s*\(\s*["']([^"']+)["']\s*(?:,[^)]*)?\)\s*;/g;
    let match;
    while ((match = printfRegex.exec(code)) !== null) {
      const text = match[1];
      if (
        /enter|input|value|number|name|give|read/i.test(text) ||
        text.trim().endsWith(':') ||
        text.trim().endsWith('?') ||
        text.trim().endsWith('>')
      ) {
        const clean = cleanStr(text);
        if (clean) prompts.push(clean + ' ');
      }
    }

    const coutRegex = /cout\s*<<\s*["']([^"']+)["']/g;
    while ((match = coutRegex.exec(code)) !== null) {
      const text = match[1];
      if (
        /enter|input|value|number|name|give|read/i.test(text) ||
        text.trim().endsWith(':') ||
        text.trim().endsWith('?') ||
        text.trim().endsWith('>')
      ) {
        const clean = cleanStr(text);
        if (clean) prompts.push(clean + ' ');
      }
    }
  } else if (lang === 'python') {
    // Matches input("prompt text") only when a prompt string is provided
    const pyRegex = /input\s*\(\s*["']([^"']+)["']\s*\)/g;
    let match;
    while ((match = pyRegex.exec(code)) !== null) {
      const text = match[1];
      if (text) {
        const clean = cleanStr(text);
        if (clean) prompts.push(clean + ' ');
      }
    }
  } else if (lang === 'java') {
    const javaRegex = /System\.out\.print(?:ln)?\s*\(\s*["']([^"']+)["']\s*\)/g;
    let match;
    while ((match = javaRegex.exec(code)) !== null) {
      const text = match[1];
      if (
        /enter|input|value|number|name|give|read/i.test(text) ||
        text.trim().endsWith(':') ||
        text.trim().endsWith('?') ||
        text.trim().endsWith('>')
      ) {
        const clean = cleanStr(text);
        if (clean) prompts.push(clean + ' ');
      }
    }
  }

  return prompts;
}

/**
 * Reconstructs the complete interactive terminal session matching online compiler outputs.
 * Interleaves prompts with user-entered values on each step, followed by the computed output.
 */
export function reconstructTerminalSession(rawStdout, promptAnswerPairs) {
  if (!promptAnswerPairs || promptAnswerPairs.length === 0) {
    return rawStdout || "";
  }
  let remaining = (rawStdout || "").trim();
  let constructed = "";

  for (const pair of promptAnswerPairs) {
    const rawP = typeof pair === 'string' ? pair : (pair.prompt || pair.cleanPrompt || '');
    const p = rawP.trim();
    const ans = pair.answer !== undefined ? pair.answer : '';
    if (p) {
      const idx = remaining.indexOf(p);
      if (idx !== -1) {
        const before = remaining.slice(0, idx).trim();
        if (before) constructed += before + "\n";
        remaining = remaining.slice(idx + p.length);
        remaining = remaining.replace(/^[:\s]+/, '');
      }
      const cleanPrompt = rawP.trimEnd();
      constructed += `${cleanPrompt} ${ans}\n`;
    }
  }

  const cleanRemaining = remaining.trim();
  if (cleanRemaining) {
    constructed += cleanRemaining;
  }

  return constructed.trimEnd();
}
