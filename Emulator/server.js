require('dotenv').config();

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const API_URL = process.env.CASANET_API_URL || 'http://192.168.51.110:8080';
const PORT = Number(process.env.PORT || 3001);

console.log(`[startup] Emulator proxy target: ${API_URL}`);
console.log(`[startup] Emulator listen port: ${PORT}`);

// Proxy all /api/* calls to the Casanet backend, stripping the /api prefix.
// Cookies are rewritten to the emulator's domain so the browser session persists.
app.use('/api', createProxyMiddleware({
  target: API_URL,
  changeOrigin: true,
  pathRewrite: { '^/api': '/API' },
  cookieDomainRewrite: '',
  // Required for SSE / streaming responses (feed endpoint)
  selfHandleResponse: false,
  on: {
    proxyReq: (proxyReq) => {
      // This proxy is same-origin to the browser but cross-origin to Casanet.
      // Strip browser Origin/Referer so the backend doesn't treat emulator requests
      // as a separate dashboard origin and reject them via CORS.
      proxyReq.removeHeader('origin');
      proxyReq.removeHeader('referer');
    },
    error: (err, req, res) => {
      console.error('[proxy error]', err.message);
      if (!res.headersSent) {
        res.status(502).json({ error: 'upstream unavailable' });
      }
    },
  },
}));

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    apiUrl: API_URL,
    port: PORT,
  });
});

// Serve the emulator UI
app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Casanet Emulator listening on port ${PORT} (API -> ${API_URL})`);
});
