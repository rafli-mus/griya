// Algoritma verifikasi resep (apoteker): resep harus SUBMITTED -> "verify" => VERIFIED; "reject" => REJECTED
// dengan alasan wajib + dokter diberi notifikasi. Setelah diproses, resep tidak bisa diubah apoteker lagi.
const { q1, run } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const N = require('../Notification/PrescriptionNotificationAlgorithm');
exports.act = (u, id, b) => {
  const r = q1('SELECT * FROM rx WHERE id=?', id); if (!r) throw E(404, 'Resep tidak ditemukan'); if (r.st !== 'SUBMITTED') throw E(409, 'Resep sudah diproses');
  if (b.act === 'verify') run("UPDATE rx SET st='VERIFIED',verified_by=? WHERE id=?", u.id, r.id);
  else if (b.act === 'reject') { const why = str(b.reason, 200, 3); run("UPDATE rx SET st='REJECTED',note=? WHERE id=?", why, r.id); N.rejected(r.dr, why) }
  else throw E(400, 'Aksi tidak valid');
  au(u, 'prescription.' + b.act, r.id);
};
