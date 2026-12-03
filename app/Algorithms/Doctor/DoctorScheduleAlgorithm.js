// Algoritma jadwal dokter (admin): validasi format jam HH:MM -> simpan jam + hari praktik + status aktif -> audit.
const { q1, run } = require('../../Models/Database');
const { E, int } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.update = (u, id, b) => {
  if (!q1('SELECT id FROM doctors WHERE id=?', id)) throw E(404, 'Dokter tidak ditemukan');
  const slots = String(b.slots || '').split(',').map(x => x.trim()).filter(Boolean);
  if (slots.some(x => !/^\d\d:\d\d$/.test(x))) throw E(400, 'Format jam HH:MM, pisahkan koma');
  const days = (Array.isArray(b.days) ? b.days : []).map(x => int(x, 0, 6));
  run('UPDATE doctors SET slots=?,days=?,active=? WHERE id=?', JSON.stringify(slots), JSON.stringify(days), b.active ? 1 : 0, id); au(u, 'doctor.updated', id);
};
