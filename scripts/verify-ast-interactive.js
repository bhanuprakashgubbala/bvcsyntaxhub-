const fs = require('fs');
const path = require('path');
const babelParser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const filePath = path.join(__dirname, '..', 'src', 'app', 'user', 'codespace', 'page.js');
const code = fs.readFileSync(filePath, 'utf8');

try {
  const ast = babelParser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx', 'typescript']
  });

  console.log('✅ Babel AST parse SUCCESSFUL! 0 syntax errors.');

  const undeclared = new Set();
  traverse(ast, {
    Program(programPath) {
      const globalScope = programPath.scope;
      programPath.traverse({
        ReferencedIdentifier(idPath) {
          const name = idPath.node.name;
          // Ignore globals like window, document, setTimeout, setInterval, fetch, performance, Date, console, Buffer, etc.
          const builtins = ['window', 'document', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'fetch', 'performance', 'Date', 'console', 'Buffer', 'Math', 'JSON', 'Object', 'Array', 'String', 'Boolean', 'Number', 'Set', 'Map', 'Promise', 'navigator', 'localStorage', 'sessionStorage', 'alert', 'confirm', 'prompt', 'requestAnimationFrame', 'cancelAnimationFrame', 'encodeURIComponent', 'decodeURIComponent', 'parseInt', 'parseFloat', 'isNaN', 'isFinite'];
          if (builtins.includes(name)) return;
          if (!idPath.scope.hasBinding(name)) {
            undeclared.add(name);
          }
        }
      });
    }
  });

  if (undeclared.size === 0) {
    console.log('✅ AST scope traversal SUCCESSFUL! 0 undeclared variables.');
  } else {
    console.log('⚠️ Undeclared variables found:', Array.from(undeclared));
  }
} catch (err) {
  console.error('❌ Babel AST parse ERROR:', err.message);
  process.exit(1);
}
