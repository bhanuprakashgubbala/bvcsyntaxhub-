const http = require('http');

http.get('http://localhost:3000/user/codespace', (res) => {
  console.log('Dev Server Status Code:', res.statusCode);
  let bytes = 0;
  res.on('data', chunk => bytes += chunk.length);
  res.on('end', () => console.log('Received bytes:', bytes));
}).on('error', err => {
  console.error('Connection error:', err.message);
});
