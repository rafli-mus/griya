// Algoritma buat pengaduan: validasi -> prioritas "urgent" bila kategori Tenaga kesehatan atau teks mengandung kata mendesak
// -> tenggat SLA (urgent 4 jam, normal 48 jam) -> simpan + log pertama -> beri tahu semua admin. Nomor tiket TKT-(1000+id).
const { qa, run, now } = require('../../Models/Database');
const { str } = require('../Security/ValidationAlgorithm');
const { push } = require('../Notification/AppointmentNotificationAlgorithm');
const T = require('../../Notifications/Templates');
exports.ticket = id => 'TKT-' + (1000 + id);
exports.rowId = t => { const m = /^TKT-(\d+)$/.exec(t); return m ? +m[1] - 1000 : 0 };
exports.create = (u, b) => {
  const k = str(b.k, 30, 1), i = str(b.i, 1000, 3), nm = u ? u.name : (str(b.n, 60) || 'Anonim');
  const prio = /darurat|segera|bahaya/i.test(i) || k === 'Tenaga kesehatan' ? 'urgent' : 'normal', due = now() + (prio === 'urgent' ? 4 : 48) * 36e5;
  const id = run('INSERT INTO complaints(uid,p,k,i,prio,due,created) VALUES(?,?,?,?,?,?,?)', u && u.role === 'pasien' ? u.id : null, nm, k, i, prio, due, now()).lastInsertRowid;
  run('INSERT INTO clogs(cid,actor,act,at) VALUES(?,?,?,?)', id, nm, 'Tiket dibuat', now());
  qa("SELECT id FROM users WHERE role='admin'").forEach(a => push(a.id, T.complaintNew(exports.ticket(id), prio)));
  return { id: exports.ticket(id) };
};
// Pelacakan tiket publik: hanya id, kategori, status (isi pengaduan tidak ditampilkan).
exports.lookup = t => { const { q1: q } = require('../../Models/Database'); const c = q('SELECT id,k,st FROM complaints WHERE id=?', exports.rowId(t)); if (!c) throw Object.assign(new Error('Tiket tidak ditemukan'), { s: 404 }); return { id: exports.ticket(c.id), k: c.k, st: c.st } };
