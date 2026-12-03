// Algoritma notifikasi resep: pemeriksaan selesai, obat siap, atau resep ditolak (ke dokter).
const { push, patientUser } = require('./AppointmentNotificationAlgorithm');
const { q1 } = require('../../Models/Database');
const T = require('../../Notifications/Templates');
exports.examDone = (pid, hasRx) => push(patientUser(pid), T.examDone(hasRx));
exports.ready = pid => push(patientUser(pid), T.rxReady());
exports.rejected = (docId, why) => { const u = q1('SELECT id FROM users WHERE doc=?', docId); if (u) push(u.id, T.rxRejected(why)) };
