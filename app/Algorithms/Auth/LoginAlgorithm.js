// Algoritma login: normalkan email -> cek kunci percobaan -> cari pengguna aktif -> verifikasi password
// -> gagal: catat percobaan + audit; berhasil: hapus catatan gagal, buat sesi, audit login.ok.
const { q1 } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const A = require('../Security/AuthenticationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.login = ({ email, pass, ip }) => {
  email = str(email, 120).toLowerCase(); const key = ip + email;
  if (A.locked(key)) throw E(429, 'Terlalu banyak percobaan, coba lagi 10 menit lagi');
  const r = q1('SELECT id,pw,role,active FROM users WHERE email=?', email);
  if (!r || !r.active || typeof pass != 'string' || !A.check(pass, r.pw)) { A.fail(key); au(null, 'login.failed', email); throw E(401, 'Email atau password salah') }
  A.clear(key); au({ id: r.id, role: r.role }, 'login.ok'); return A.startSession(r.id);
};
