const http = require('http');

const payload = JSON.stringify({
  language: 'c',
  code: `#include <stdio.h>
int main() {
    int a, b;
    printf("Enter a value for a: ");
    scanf("%d", &a);
    printf("Enter a value for b: ");
    scanf("%d", &b);
    printf("Sum = %d\\n", a+b);
    return 0;
}`,
  stdin: '10\n20',
  server: 'default',
  autoFallback: true
});

const req = http.request('http://localhost:3000/api/compile', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
}, (res) => {
  console.log('Compile API Status Code:', res.statusCode);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Response:', data);
  });
});

req.on('error', (e) => console.error('Req error:', e.message));
req.write(payload);
req.end();
