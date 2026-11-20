const http = require('http');

const payload = JSON.stringify({
  language: 'c',
  code: `#include <stdio.h>
int main() {
    printf("Missing semicolon")
    return 0;
}`,
  server: 'default'
});

const req = http.request('http://localhost:3000/api/compile', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const json = JSON.parse(data);
    console.log('Error status:', json.exitCode !== 0 || !json.success ? 'GENUINE ERROR DETECTED' : 'UNEXPECTED');
    console.log('Compiler diagnostic:', (json.compileError || json.output || json.run?.stderr || '').trim());
  });
});
req.write(payload);
req.end();
