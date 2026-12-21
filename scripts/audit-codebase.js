const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// Helper to recursively get files
function getFiles(dir, matchExt = /\.(js|jsx|ts|tsx|prisma|sql|json|toml)$/) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === 'node_modules' || file === '.next' || file === '.git') continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getFiles(fullPath, matchExt));
    } else if (matchExt.test(file)) {
      results.push(fullPath);
    }
  }
  return results;
}

const allFiles = getFiles(path.join(root, 'src'));
console.log('Total source files in src/:', allFiles.length);

// 1. Database usage check: Prisma vs Supabase
const prismaUsage = [];
const supabaseUsage = [];

for (const f of allFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const relPath = path.relative(root, f).replace(/\\/g, '/');

  if (content.includes('@prisma/client') || content.includes('prisma.') || content.includes('prisma/')) {
    prismaUsage.push(relPath);
  }
  if (content.includes('@supabase/supabase-js') || content.includes('supabase.') || content.includes('createClient(')) {
    supabaseUsage.push(relPath);
  }
}

console.log('\n--- PRISMA USAGE (' + prismaUsage.length + ' files) ---');
console.log(prismaUsage.slice(0, 30).join('\n'));
if (prismaUsage.length > 30) console.log('...and', prismaUsage.length - 30, 'more');

console.log('\n--- SUPABASE USAGE (' + supabaseUsage.length + ' files) ---');
console.log(supabaseUsage.join('\n'));

// 2. Check for admin credentials / master key in codebase
console.log('\n--- ADMIN / HARDCODED CREDENTIAL SEARCH ---');
const credPatterns = [/admin@nextgenlabs\.co/i, /NGL-ROOT-ADMIN/i, /admin123/i];
for (const f of allFiles) {
  const content = fs.readFileSync(f, 'utf8');
  const relPath = path.relative(root, f).replace(/\\/g, '/');
  for (const pat of credPatterns) {
    if (pat.test(content)) {
      console.log('Match in ' + relPath + ' for ' + pat);
    }
  }
}

// 3. Check prisma/schema.prisma
const prismaSchemaPath = path.join(root, 'prisma', 'schema.prisma');
if (fs.existsSync(prismaSchemaPath)) {
  console.log('\n--- PRISMA SCHEMA SUMMARY ---');
  const schema = fs.readFileSync(prismaSchemaPath, 'utf8');
  const models = [...schema.matchAll(/model\s+([A-Za-z0-9_]+)/g)].map(m => m[1]);
  console.log('Datasource provider:', schema.match(/provider\s*=\s*"([^"]+)"/)?.[1]);
  console.log('Models defined (' + models.length + '):', models.join(', '));
}

// 4. List all API routes
const apiRoutes = allFiles
  .filter(f => f.includes('app' + path.sep + 'api'))
  .map(f => path.relative(root, f).replace(/\\/g, '/'));
console.log('\n--- API ROUTES (' + apiRoutes.length + ') ---');
console.log(apiRoutes.join('\n'));
