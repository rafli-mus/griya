// Algoritma proses pengaduan: ubah status (Diterima/Diproses/Selesai) + catatan -> riwayat tindak lanjut -> audit
// -> pelapor (bila punya akun) diberi notifikasi.
const { q1, run, now } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const { push } = require('../Notification/AppointmentNotificationAlgorithm');
const T = require('../../Notifications/Templates');
const { rowId, ticket } = require('./CreateComplaintAlgorithm');
exports.setStatus = (u, t, st, note) => {
  const id = rowId(t), c = q1('SELECT * FROM complaints WHERE id=?', id); if (!c) throw E(404, 'Tiket tidak ditemukan');
  if (!['Diterima', 'Diproses', 'Selesai'].includes(st)) throw E(400, 'Status tidak valid');
  run('UPDATE complaints SET st=? WHERE id=?', st, id); run('INSERT INTO clogs(cid,actor,act,at) VALUES(?,?,?,?)', id, u.name, 'Status: ' + st + (note ? ' - ' + str(note, 200) : ''), now());
  au(u, 'complaint.' + st, id); push(c.uid, T.complaintUpdated(ticket(id), st));
};
exports.process = (u, t, note) => exports.setStatus(u, t, 'Diproses', note);
