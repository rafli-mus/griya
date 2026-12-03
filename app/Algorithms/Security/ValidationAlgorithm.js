// Algoritma validasi input (server-side):
// 1. Teks dipangkas lalu dicek panjang min/maks.  2. Angka harus bilangan bulat dalam rentang.
// 3. Nilai desimal klinis dicek rentang wajar.   4. HTML dari editor dibersihkan dari script/handler berbahaya.
// Gagal -> HttpError (status 400) yang dikirim apa adanya ke pengguna.
const E = (s, m) => Object.assign(new Error(m), { s });
const str = (x, max, min = 0) => { x = typeof x == 'string' ? x.trim() : ''; if (x.length < min || x.length > max) throw E(400, 'Input tidak valid atau terlalu panjang'); return x };
const int = (x, min, max) => { x = Number(x); if (!Number.isInteger(x) || x < min || x > max) throw E(400, 'Angka tidak valid'); return x };
const num = (x, min, max) => { if (x === '' || x == null) return null; x = Number(x); if (!isFinite(x) || x < min || x > max) throw E(400, 'Nilai di luar rentang wajar'); return x };
const cut = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
const email = x => { x = str(x, 120, 5).toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)) throw E(400, 'Format email salah'); return x };
const phone = (x, min = 8) => { x = str(x, 16, min); if (x && !/^[0-9+ -]+$/.test(x)) throw E(400, 'Nomor HP tidak valid'); return x };
const safeUrl = u => { u = cut(u, 300); return /^(#\/|\/|https?:\/\/|assets\/|uploads\/|mailto:|tel:)/i.test(u) ? u : '' };
const sanitizeHtml = h => String(h || '')
  .replace(/<\s*(script|style|iframe|object|embed|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
  .replace(/<\s*(script|style|iframe|object|embed|link|meta|form)[^>]*>/gi, '')
  .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)\s*=\s*(["'])\s*(javascript|data):[^"']*\2/gi, '$1="#"');
module.exports = { E, str, int, num, cut, email, phone, safeUrl, sanitizeHtml };
