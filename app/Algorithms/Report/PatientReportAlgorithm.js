// Algoritma laporan pasien: jumlah pasien terdaftar dan sebaran pengaduan per status (tanpa identitas pasien).
const { qa, q1 } = require('../../Models/Database');
exports.run = () => ({ patients: q1('SELECT COUNT(*) c FROM patients').c, cmp: qa('SELECT st n,COUNT(*) c FROM complaints GROUP BY st') });
