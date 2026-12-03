// Inti server HTTP: header keamanan -> konteks (IP) -> /api/* diproses Router (JSON), selain itu file statis (routes/web.js).
const http = require('http');
const headers = require('./Middleware/SecurityHeaders');
const { dispatch } = require('./Router');
const A = require('../Algorithms/Security/AuthenticationAlgorithm');
const ctxIp = require('../Services/RequestContext');
const { E } = require('../Algorithms/Security/ValidationAlgorithm');
const limit = p => p === '/api/uploads' ? 3e6 : p.startsWith('/api/site') ? 7e5 : 4e4;
const json = (res, s, o) => { res.writeHead(s, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)) };
module.exports = ({ web }) => http.createServer((req, res) => {
  headers(res); let url, p; try { url = new URL(req.url, 'http://x'); p = decodeURIComponent(url.pathname) } catch (e) { res.writeHead(400); return res.end() }
  if (!p.startsWith('/api/')) return web.handle(req, res, p);
  let raw = '', over = false; const max = limit(p);
  req.on('data', c => { raw += c; if (raw.length > max) { over = true; req.destroy() } });
  req.on('end', () => {
    try {
      if (over) throw E(413, 'Data terlalu besar'); if (req.method !== 'GET' && !/json/.test(req.headers['content-type'] || '')) throw E(415, 'Harus JSON');
      ctxIp.ip = req.socket.remoteAddress || '';
      json(res, 200, dispatch({ req, res, url, path: p.slice(4), b: raw ? JSON.parse(raw) : {}, u: A.userFromToken(A.tokenOf(req)) }));
    } catch (e) { const bad = e instanceof SyntaxError; if (!e.s && !bad) console.error(e); json(res, e.s || (bad ? 400 : 500), { error: e.s ? e.message : bad ? 'JSON tidak valid' : 'Kesalahan server' }) }
  });
});
