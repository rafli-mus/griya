// Algoritma nomor antrean: jumlah janji dokter pada tanggal itu + 1, diberi awalan layanan (U/G/A/L), format "U-01".
// Dijalankan di dalam transaksi supaya dua pendaftar bersamaan tidak mendapat nomor sama.
const { q1 } = require('../../Models/Database');
exports.nextNumber = (dr, dt, prefix) => prefix + '-' + String(q1('SELECT COUNT(*) c FROM appts WHERE dr=? AND dt=?', dr, dt).c + 1).padStart(2, '0');
// Algoritma status antrean publik: dari kode GSxxxx tampilkan nomor, status janji, tahap kunjungan, dan jumlah pasien di depan.
const { q1: _q1 } = require('../../Models/Database');
exports.status = codeStr => {
  const m = /^GS(\d+)$/.exec(codeStr), a = m && _q1('SELECT id,dr,dt,jm,st,q FROM appts WHERE id=?', +m[1] - 1000);
  if (!a) throw Object.assign(new Error('Kode tidak ditemukan'), { s: 404 });
  a.ahead = _q1("SELECT COUNT(*) c FROM appts WHERE dr=? AND dt=? AND q<? AND st IN ('CONFIRMED','CHECKED_IN')", a.dr, a.dt, a.q).c;
  const v = _q1('SELECT st,called FROM visits WHERE appt=?', a.id); a.vst = v ? v.st : null; a.called = v ? v.called : 0; return a;
};
