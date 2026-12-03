// Algoritma panggil antrean: kunjungan harus menunggu (WAITING/TRIAGED) -> tandai dipanggil -> notifikasi ke pasien.
const { q1, run } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const V = require('../../Policies/VisitPolicy');
const N = require('../Notification/QueueNotificationAlgorithm');
exports.call = (u, id) => {
  const v = V.load(id); V.mustBeAssigned(u, v); if (!['WAITING', 'TRIAGED'].includes(v.st)) throw E(409, 'Pasien tidak sedang menunggu');
  run('UPDATE visits SET called=1 WHERE id=?', v.id); N.called(v.pid, q1('SELECT q FROM appts WHERE id=?', v.appt).q);
};
