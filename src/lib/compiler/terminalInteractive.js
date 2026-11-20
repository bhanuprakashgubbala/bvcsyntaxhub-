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
    // 1. Check for printf(...) or std::cout << "..."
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

    // 2. Fallback: If no explicit prompts found from printf/cout, extract from raw scanf or cin
    if (prompts.length === 0) {
      const scanfRegex = /scanf\s*\(\s*["']([^"']+)["']/g;
      let scanfMatch;
      let count = 0;
      while ((scanfMatch = scanfRegex.exec(code)) !== null) {
        const format = scanfMatch[1];
        const specifiers = format.match(/%[0-9]*[a-zA-Z]/g) || [];
        count += specifiers.length;
      }
      if (count > 0) {
        for (let i = 1; i <= count; i++) {
          prompts.push(`Input #${i}: `);
        }
      }

      if (prompts.length === 0) {
        const cinRegex = /cin\s*>>\s*([a-zA-Z0-9_]+(?:\s*>>\s*[a-zA-Z0-9_]+)*)/g;
        let cinMatch;
        while ((cinMatch = cinRegex.exec(code)) !== null) {
          const vars = cinMatch[1].split('>>').map(v => v.trim()).filter(Boolean);
          for (const v of vars) {
            prompts.push(`Input (${v}): `);
          }
        }
      }
    }
  } else if (lang === 'python') {
    // Matches input("prompt") or raw input()
    const pyRegex = /input\s*\(\s*(?:["']([^"']*)["'])?\s*\)/g;
    let match;
    let unpromptedCount = 0;
    while ((match = pyRegex.exec(code)) !== null) {
      const text = match[1];
      if (text) {
        const clean = cleanStr(text);
        if (clean) prompts.push(clean + ' ');
      } else {
        unpromptedCount++;
        prompts.push(`Input #${unpromptedCount}: `);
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

    if (prompts.length === 0 && (code.includes('Scanner') || code.includes('next()') || code.includes('nextInt()') || code.includes('nextLine()'))) {
      const scanMethods = code.match(/\.next(Int|Double|Float|Line|Long|Short|Byte)?\s*\(\s*\)/g) || [];
      const count = Math.max(scanMethods.length, 1);
      for (let i = 1; i <= count; i++) {
        prompts.push(`Input #${i}: `);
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
