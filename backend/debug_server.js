console.log('Node version:', process.version);
console.log('Starting server...');

try {
  const express = require('express');
  console.log('Express loaded successfully');
  
  const app = express();
  console.log('Express app created');
  
  app.get('/test', (req, res) => {
    console.log('Test route hit');
    res.json({ message: 'Success' });
  });
  console.log('Route registered');
  
  const server = app.listen(5000, '0.0.0.0', () => {
    console.log('Server bound to port 5000');
    const addr = server.address();
    console.log('Address info:', addr);
  });
  
  server.on('error', (error) => {
    console.error('Server error:', error);
  });
  
  console.log('Listen called');
} catch (error) {
  console.error('Error during startup:', error);
  process.exit(1);
}

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});

setTimeout(() => {
  console.log('Server still running after 10 seconds');
}, 10000);
