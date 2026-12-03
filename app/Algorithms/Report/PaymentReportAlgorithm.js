// Algoritma laporan pembayaran: total penerimaan per metode pada rentang tanggal.
const { qa } = require('../../Models/Database');
exports.run = (f, t) => ({ rev: qa('SELECT method n,SUM(amount) s FROM payments WHERE d BETWEEN ? AND ? GROUP BY method', f, t) });
