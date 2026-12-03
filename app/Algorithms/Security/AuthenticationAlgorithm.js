// Algoritma autentikasi:
// 1. Password di-hash scrypt + salt acak; dibandingkan dengan timingSafeEqual.
// 2. Sesi = token acak 256 bit di tabel sessions (7 hari), dikirim lewat cookie HttpOnly.
// 3. Pembatasan: 5 kali gagal per (IP+email) -> kunci 10 menit.
const crypto = require('crypto');
const { q1, run, now } = require('../../Models/Database');
const hash = p => { const s = crypto.randomBytes(16).toString('hex'); return s + ':' + crypto.scryptSync(p, s, 64).toString('hex') };
const check = (p, h) => { const [s, k] = h.split(':'); return crypto.timingSafeEqual(crypto.scryptSync(p, s, 64), Buffer.from(k, 'hex')) };
const startSession = uid => { run('DELETE FROM sessions WHERE exp<?', now()); const t = crypto.randomBytes(32).toString('hex'); run('INSERT INTO sessions VALUES(?,?,?)', t, uid, now() + 7 * 864e5); return t };
const tokenOf = req => { const m = /(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie || ''); return m ? m[1] : null };
const userFromToken = t => t ? q1('SELECT u.id,u.role,u.name,u.doc FROM sessions s JOIN users u ON u.id=s.uid WHERE s.tok=? AND s.exp>? AND u.active=1', t, now()) || null : null;
const endSession = t => { if (t) run('DELETE FROM sessions WHERE tok=?', t) };
const fails = new Map();
const locked = k => { const f = fails.get(k); return !!f && f.n >= 5 && now() - f.t < 6e5 };
const fail = k => { const f = fails.get(k) || { n: 0 }; fails.set(k, { n: f.n + 1, t: now() }) };
const clear = k => fails.delete(k);
module.exports = { hash, check, startSession, tokenOf, userFromToken, endSession, locked, fail, clear };
