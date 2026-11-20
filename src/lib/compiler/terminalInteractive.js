/**
 * Interactive Terminal Console Engine for Code Space
 * Provides:
 * 1. Token-aware extraction of sequential prompts across C, C++, Python, and Java
 * 2. Reconstruction of interactive terminal sessions (interleaved prompts, user inputs, and program outputs)
 */

export function extractInteractivePrompts(code, language = '') {
  const prompts = [];
  if (!code) return prompts;

  const lang = (language || '').toLowerCase();
  const lines = code.split('\n');

  // 1. Python Parser (input("..."))
  if (lang.includes('py') || code.includes('def ') || (code.includes('input(') && !code.includes(';'))) {
    const pyRegex = /input\s*\(\s*(?:(['"])(.*?)\1)?\s*\)/g;
    let match;
    let idx = 1;
    while ((match = pyRegex.exec(code)) !== null) {
      const promptText = match[2] ? match[2].replace(/\\n/g, '').trim() : `Enter input value #${idx}:`;
      prompts.push(promptText.endsWith(':') || promptText.endsWith('?') || promptText.endsWith('>') ? `${promptText} ` : `${promptText}: `);
      idx++;
    }
    if (prompts.length > 0) return prompts;
  }

  // 2. Generic Token-aware Scanner for C / C++ / Java
  let lastPrompt = null;
  let inputCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//') || line.startsWith('/*') || line.startsWith('*')) continue;

    // Detect print statements that look like input prompts
    const printMatch = line.match(/(?:printf|puts|cout\s*<<|System\.out\.print(?:ln)?)\s*(?:\(\s*)?(['"])(.*?)\1/);
    if (printMatch && printMatch[2]) {
      const text = printMatch[2].replace(/\\n/g, '').trim();
      if (text) {
        lastPrompt = text.endsWith(':') || text.endsWith('?') || text.endsWith('>') ? `${text} ` : `${text}: `;
      }
    }

    // Detect C scanf: scanf("%d %d", &a, &b)
    const scanfMatch = line.match(/scanf\s*\(\s*["']([^"']+)["']/);
    if (scanfMatch) {
      const formatStr = scanfMatch[1];
      const specifiers = (formatStr.match(/%[0-9]*[a-zA-Z]/g) || []).filter(s => s !== '%%');
      const count = Math.max(1, specifiers.length);
      for (let k = 0; k < count; k++) {
        inputCount++;
        if (lastPrompt && k === 0) {
          prompts.push(lastPrompt);
          lastPrompt = null;
        } else if (lastPrompt && k > 0) {
          prompts.push(`Enter next value: `);
        } else {
          prompts.push(`Enter input value #${inputCount}: `);
        }
      }
      continue;
    }

    // Detect C++ cin: cin >> a >> b;
    const cinMatch = line.match(/cin\s*>>/);
    if (cinMatch) {
      const extractions = (line.match(/>>/g) || []).length;
      for (let k = 0; k < extractions; k++) {
        inputCount++;
        if (lastPrompt && k === 0) {
          prompts.push(lastPrompt);
          lastPrompt = null;
        } else {
          prompts.push(`Enter input value #${inputCount}: `);
        }
      }
      continue;
    }

    // Detect Java Scanner: sc.nextInt(), sc.next(), sc.nextLine()
    const javaScanMatch = line.match(/(?:\.nextInt|\.nextLine|\.next|\.nextDouble|\.nextFloat|\.nextLong|\.readLine)\s*\(/);
    if (javaScanMatch) {
      inputCount++;
      if (lastPrompt) {
        prompts.push(lastPrompt);
        lastPrompt = null;
      } else {
        prompts.push(`Enter input value #${inputCount}: `);
      }
      continue;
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
    const p = pair.prompt.trim();
    const idx = remaining.indexOf(p);
    if (idx !== -1) {
      const before = remaining.slice(0, idx).trim();
      if (before) constructed += before + "\n";
      remaining = remaining.slice(idx + p.length);
      remaining = remaining.replace(/^[:\s]+/, '');
    }
    const cleanPrompt = pair.prompt.trimEnd();
    constructed += `${cleanPrompt} ${pair.answer}\n`;
  }

  const cleanRemaining = remaining.trim();
  if (cleanRemaining) {
    constructed += cleanRemaining;
  }

  return constructed.trimEnd();
}
