// Rute web: berkas statis dari public/ dan gambar unggahan dari storage/uploads (tipe konten dibatasi, anti path traversal).
const fs = require('fs'), path = require('path');
const { STORAGE } = require('../app/Models/Database');
const PUB = path.join(__dirname, '..', 'public'), UP = path.join(STORAGE, 'uploads');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
exports.handle = (req, res, p) => {
  const up = p.startsWith('/uploads/'), base = up ? UP : PUB, f = path.join(base, up ? p.slice(9) : (p === '/' ? 'index.html' : p));
  if (!f.startsWith(base + path.sep)) { res.writeHead(403); return res.end() }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('Tidak ditemukan') } const t = MIME[path.extname(f)]; if (up && !t) { res.writeHead(404); return res.end() } res.writeHead(200, { 'Content-Type': t || 'application/octet-stream', 'Cache-Control': up ? 'public, max-age=86400' : 'no-cache' }); res.end(d) });
};
