const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else if (/\.(js|jsx|ts|tsx)$/.test(file)) {
      results.push(fullPath);
    }
  }
  return results;
}

const allFiles = getFiles(path.join(root, 'src'));

const dbImports = [];
const supabaseImports = [];

for (const f of allFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const rel = path.relative(root, f).replace(/\\/g, '/');
  if (content.includes("from '@/lib/db'") || content.includes('from "../lib/db"') || content.includes("from '../../lib/db'") || content.includes("from '../../../lib/db'")) {
    dbImports.push(rel);
  }
  if (content.includes("from '@/lib/supabase'") || content.includes('from "../lib/supabase"') || content.includes("from '../../lib/supabase'") || content.includes("from '../../../lib/supabase'")) {
    supabaseImports.push(rel);
  }
}

console.log('Files importing db (Prisma):', dbImports.length);
console.log(dbImports.join('\n'));

console.log('\nFiles importing supabase:', supabaseImports.length);
console.log(supabaseImports.join('\n'));
