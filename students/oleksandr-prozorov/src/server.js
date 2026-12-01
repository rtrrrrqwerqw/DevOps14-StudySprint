'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const publicDir = path.join(__dirname, 'public');
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']]
]);
const tips = [
  'Почни з невеликого завдання — перший крок найскладніший.',
  'Після 25 хвилин роботи зроби коротку перерву.',
  'Записуй конкретні результати, а не лише плани.',
  'Складне завдання краще розділити на кілька простих.'
];
function createServer() {
  return http.createServer((req, res) => {
    const route = new URL(req.url, 'http://localhost').pathname;
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', Allow: 'GET' });
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }
    if (route === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ status: 'ok', app: 'StudySprint', version: '1.0.0' }));
      return;
    }
    if (route === '/api/tip') {
      const dateKey = Math.floor(Date.now() / 86400000);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ tip: tips[dateKey % tips.length] }));
      return;
    }
    const file = files.get(route);
    if (!file) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }
    const [filename, contentType] = file;
    fs.readFile(path.join(publicDir, filename), (error, bytes) => {
      if (error) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal server error');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=300' });
      res.end(bytes);
    });
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT має бути числом у межах 1..65535');
    process.exit(1);
  }
  const server = createServer();
  server.listen(port, '0.0.0.0', () => console.log('StudySprint running on port ' + port));
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
module.exports = { createServer };
