const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const targetPath = path.join(__dirname, '../src/app/user/codespace/page.js');
let code = fs.readFileSync(targetPath, 'utf8');

// 1. Locate start of MAIN PRO IDE CONTAINER and end
const ideAnchor = '{/* MAIN PRO IDE CONTAINER */}';
const drawerAnchor = '{/* Floating AI Socratic Teaching Assistant Drawer */}';

const ideIdx = code.indexOf(ideAnchor);
const drawerIdx = code.indexOf(drawerAnchor);

if (ideIdx === -1 || drawerIdx === -1) {
  console.error('Could not find IDE or Drawer anchors in page.js');
  process.exit(1);
}

// 2. Read the replacement template
const templatePath = path.join(__dirname, 'ide-template.jsx');
const newIdeBlock = fs.readFileSync(templatePath, 'utf8');

// Replace the block
code = code.slice(0, ideIdx) + newIdeBlock + '\n\n      ' + code.slice(drawerIdx);

// Validate with Babel
try {
  parser.parse(code, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Stage B Syntax Valid! File size:', code.length);
} catch (err) {
  console.error('✗ Stage B Parse Error:', err.message);
  process.exit(1);
}

fs.writeFileSync(targetPath, code);
console.log('Stage B applied successfully to page.js!');
