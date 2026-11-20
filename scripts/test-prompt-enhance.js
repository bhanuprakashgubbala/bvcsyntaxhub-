const fs = require('fs');

function extractInteractivePromptsEnhanced(code, language) {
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

    // 2. If NO prompts found from printf/cout, check for raw scanf/cin
    if (prompts.length === 0) {
      // Check scanf format specifiers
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

      // Check cin >> var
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

console.log('Testing Enhanced Prompts:');
console.log('C printf/scanf:', extractInteractivePromptsEnhanced('printf("Enter a: "); scanf("%d", &a);', 'c'));
console.log('C raw scanf:', extractInteractivePromptsEnhanced('scanf("%d %d", &a, &b);', 'c'));
console.log('CPP raw cin:', extractInteractivePromptsEnhanced('cin >> a >> b;', 'cpp'));
console.log('Python raw input():', extractInteractivePromptsEnhanced('x = int(input())\ny = int(input())', 'python'));
console.log('Java raw Scanner:', extractInteractivePromptsEnhanced('Scanner sc = new Scanner(System.in); int a = sc.nextInt(); int b = sc.nextInt();', 'java'));
