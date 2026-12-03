// Algoritma riwayat pasien: ambil semua kunjungan milik satu pasien lengkap dengan rekam medis, resep, dan tagihan.
const { visitRows } = require('../../Models/Queries');
exports.forPatient = pid => visitRows('v.pid=?', [pid], { clin: 1, rx: 1, inv: 1 });
