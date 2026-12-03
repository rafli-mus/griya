// Algoritma laporan janji: sebaran status janji (selesai, batal, tidak hadir, dst.) pada rentang tanggal.
const { qa } = require('../../Models/Database');
exports.run = (f, t) => ({ appt: qa('SELECT st n,COUNT(*) c FROM appts WHERE dt BETWEEN ? AND ? GROUP BY st', f, t) });
