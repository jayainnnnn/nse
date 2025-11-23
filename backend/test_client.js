const http = require('http');

console.log('Making request to http://localhost:5000/test');

const req = http.get('http://localhost:5000/test', (res) => {
  console.log('Response status:', res.statusCode);
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('Response body:', data);
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.error('Request error:', error);
  process.exit(1);
});

req.setTimeout(5000, () => {
  console.error('Request timed out');
  req.destroy();
  process.exit(1);
});
