// Algoritma detail/ubah layanan (admin): cek ada -> harga 0..100 juta -> simpan harga + status -> audit.
const { q1, run } = require('../../Models/Database');
const { E, int } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.get = id => q1('SELECT * FROM services WHERE id=?', id);
exports.update = (u, id, b) => { if (!exports.get(id)) throw E(404, 'Layanan tidak ditemukan'); run('UPDATE services SET price=?,active=? WHERE id=?', int(b.price, 0, 1e8), b.active ? 1 : 0, id); au(u, 'service.updated', id, 'harga ' + b.price) };
