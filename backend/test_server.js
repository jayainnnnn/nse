const express = require('express');
const app = express();

console.log('Starting minimal server...');

app.get('/test', (req, res) => {
  console.log('Test route hit');
  res.json({ message: 'Test successful' });
});

app.listen(5000, () => {
  console.log('Minimal server running on port 5000');
});

// Keep alive
setInterval(() => {
  console.log('Server still alive at', new Date().toISOString());
}, 5000);
