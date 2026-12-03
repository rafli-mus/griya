// Kebijakan akses per objek kunjungan: dokter hanya boleh menyentuh kunjungan pasiennya sendiri.
const { E } = require('../Algorithms/Security/ValidationAlgorithm');
const { q1 } = require('../Models/Database');
exports.load = id => { const v = q1('SELECT * FROM visits WHERE id=?', id); if (!v) throw E(404, 'Kunjungan tidak ditemukan'); return v };
exports.mustBeAssigned = (u, v) => { if (u.role === 'dokter' && v.dr !== u.doc) throw E(403, 'Bukan pasien Anda') };
