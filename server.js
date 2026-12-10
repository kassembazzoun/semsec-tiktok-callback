const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const logs = [];

app.use((req, res, next) => {
  const entry = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    path: req.path,
    query: req.query,
    headers: req.headers,
    body: req.body,
    ip: req.ip
  };
  logs.push(entry);
  console.log(JSON.stringify(entry, null, 2));
  next();
});

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>SemSec TikTok Callback</title></head>
    <body style="font-family:monospace;background:#111;color:#0f0;padding:20px">
      <h1>SemSec - TikTok OAuth Callback Server</h1>
      <p>This server logs all incoming requests.</p>
      <p><a href="/logs" style="color:#0ff">/logs</a> - View all captured requests</p>
      <p><a href="/callback" style="color:#0ff">/callback</a> - OAuth callback endpoint</p>
      <p>Status: ACTIVE</p>
    </body>
    </html>
  `);
});

app.all('/callback', (req, res) => {
  const data = {
    message: 'Callback received',
    timestamp: new Date().toISOString(),
    method: req.method,
    query_params: req.query,
    headers: req.headers,
    body: req.body,
    code: req.query.code || null,
    state: req.query.state || null,
    scopes: req.query.scopes || null,
    error: req.query.error || null,
    error_description: req.query.error_description || null
  };
  res.json(data);
});

app.get('/logs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>SemSec - Request Logs</title>
      <meta http-equiv="refresh" content="5">
    </head>
    <body style="font-family:monospace;background:#111;color:#0f0;padding:20px">
      <h1>Captured Requests (${logs.length} total) - Auto-refreshes every 5s</h1>
      <a href="/logs/json" style="color:#0ff">View as JSON</a> |
      <a href="/logs/clear" style="color:#f00">Clear logs</a>
      <hr style="border-color:#333">
      ${logs.slice().reverse().map((l, i) => `
        <div style="border:1px solid #333;padding:10px;margin:10px 0">
          <strong>#${logs.length - i}</strong> [${l.timestamp}] ${l.method} ${l.url}<br>
          <details>
            <summary style="color:#ff0;cursor:pointer">Query Params</summary>
            <pre>${JSON.stringify(l.query, null, 2)}</pre>
          </details>
          <details>
            <summary style="color:#ff0;cursor:pointer">Headers</summary>
            <pre>${JSON.stringify(l.headers, null, 2)}</pre>
          </details>
          <details>
            <summary style="color:#ff0;cursor:pointer">Body</summary>
            <pre>${JSON.stringify(l.body, null, 2)}</pre>
          </details>
        </div>
      `).join('')}
    </body>
    </html>
  `);
});

app.get('/logs/json', (req, res) => {
  res.json(logs);
});

app.get('/logs/clear', (req, res) => {
  logs.length = 0;
  res.redirect('/logs');
});

app.get('/privacy', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>Privacy Policy - SemSec</title></head>
    <body style="font-family:sans-serif;max-width:800px;margin:40px auto;padding:20px">
      <h1>Privacy Policy</h1>
      <p>Last updated: ${new Date().toISOString().split('T')[0]}</p>
      <h2>Data Collection</h2>
      <p>This application collects OAuth callback data from TikTok for authorized security testing purposes only. Data collected includes authorization codes, access tokens, and associated metadata.</p>
      <h2>Data Usage</h2>
      <p>All data is used solely for security research and testing. No personal data is shared with third parties.</p>
      <h2>Data Retention</h2>
      <p>Data is stored temporarily in memory and cleared upon server restart.</p>
      <h2>Contact</h2>
      <p>For questions about this privacy policy, contact the application administrator.</p>
    </body>
    </html>
  `);
});

app.get('/terms', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head><title>Terms of Service - SemSec</title></head>
    <body style="font-family:sans-serif;max-width:800px;margin:40px auto;padding:20px">
      <h1>Terms of Service</h1>
      <p>Last updated: ${new Date().toISOString().split('T')[0]}</p>
      <p>This application is used for authorized security testing and research purposes.</p>
      <p>By using this application, you agree that it is used in compliance with applicable laws and platform terms of service.</p>
    </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`SemSec TikTok Callback Server running on port ${PORT}`);
});
