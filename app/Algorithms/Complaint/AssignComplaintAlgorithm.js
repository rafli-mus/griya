// Algoritma tugaskan pengaduan: pilih petugas penanggung jawab (nama staf admin) -> simpan + catat di riwayat tindak lanjut.
const { q1, run, now } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const { rowId } = require('./CreateComplaintAlgorithm');
exports.assign = (u, ticket, assignee) => {
  const id = rowId(ticket); if (!q1('SELECT id FROM complaints WHERE id=?', id)) throw E(404, 'Tiket tidak ditemukan');
  const who = str(assignee, 60); run('UPDATE complaints SET assignee=? WHERE id=?', who, id); run('INSERT INTO clogs(cid,actor,act,at) VALUES(?,?,?,?)', id, u.name, 'Ditugaskan ke ' + (who || '-'), now()); au(u, 'complaint.assigned', id, who);
};
