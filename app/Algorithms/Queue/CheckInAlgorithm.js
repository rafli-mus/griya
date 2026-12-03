// Algoritma check-in: janji harus CONFIRMED dan tanggalnya hari ini -> (transaksi) status CHECKED_IN + buat kunjungan
// berstatus WAITING -> audit -> notifikasi nomor antrean ke pasien.
const { q1, run, tx, today, now } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const N = require('../Notification/AppointmentNotificationAlgorithm');
exports.checkIn = (u, id) => {
  const a = q1('SELECT * FROM appts WHERE id=?', id); if (!a) throw E(404, 'Janji tidak ditemukan');
  if (a.st !== 'CONFIRMED') throw E(409, 'Janji belum dikonfirmasi'); if (a.dt !== today()) throw E(409, 'Check-in hanya pada hari kunjungan');
  tx(() => { run("UPDATE appts SET st='CHECKED_IN' WHERE id=?", a.id); run('INSERT INTO visits(appt,pid,dr,checkin) VALUES(?,?,?,?)', a.id, a.pid, a.dr, now()) });
  au(u, 'checkin', a.id); N.checkedIn(a);
};
