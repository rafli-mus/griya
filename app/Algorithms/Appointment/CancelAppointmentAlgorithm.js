// Algoritma ubah status janji (konfirmasi / batal / tidak hadir):
// pasien hanya boleh membatalkan janji miliknya; konfirmasi hanya dari PENDING; tidak hadir hanya dari CONFIRMED;
// batal hanya dari PENDING/CONFIRMED. Setiap perubahan diaudit; konfirmasi memberi notifikasi.
const { q1, run } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const N = require('../Notification/AppointmentNotificationAlgorithm');
exports.changeStatus = (u, id, st) => {
  const a = q1('SELECT a.*,pt.uid FROM appts a JOIN patients pt ON pt.id=a.pid WHERE a.id=?', id); if (!a) throw E(404, 'Janji tidak ditemukan');
  if (!['CONFIRMED', 'CANCELLED', 'NO_SHOW'].includes(st)) throw E(400, 'Status tidak valid');
  if (u.role === 'pasien' && (a.uid !== u.id || st !== 'CANCELLED')) throw E(403, 'Akses ditolak');
  if (st === 'CONFIRMED' && a.st !== 'PENDING') throw E(409, 'Hanya janji menunggu yang bisa dikonfirmasi');
  if (st === 'NO_SHOW' && a.st !== 'CONFIRMED') throw E(409, 'Status tidak bisa diubah');
  if (st === 'CANCELLED' && !['PENDING', 'CONFIRMED'].includes(a.st)) throw E(409, 'Janji tidak bisa dibatalkan');
  run('UPDATE appts SET st=? WHERE id=?', st, a.id); au(u, 'appointment.' + st.toLowerCase(), a.id);
  if (st === 'CONFIRMED') N.confirmed(a);
};
exports.markPastNoShows = () => run("UPDATE appts SET st='NO_SHOW' WHERE st='CONFIRMED' AND dt<?", require('../../Models/Database').today()).changes;
