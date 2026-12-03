// Algoritma rekam medis (SOAP):
// save   : kunjungan harus IN_EXAM -> catatan belum terkunci -> diagnosis ICD valid -> (transaksi) simpan SOAP + tindakan.
// finish : rekam medis harus ada -> (transaksi) kunci + tanda tangan, buat tagihan, pindah tahap
//          (ada resep -> farmasi, tanpa resep -> kasir dan tagihan langsung UNPAID) -> notifikasi.
const { q1, run, tx, now } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
const { find } = require('./DiagnosisAlgorithm');
const { save: saveTreatment } = require('./TreatmentAlgorithm');
const { forVisit } = require('../Billing/GenerateInvoiceAlgorithm');
const { toNext } = require('../Queue/CompleteQueueAlgorithm');
const N = require('../Notification/PrescriptionNotificationAlgorithm');
exports.save = (u, id, b) => {
  const v = V.load(id); V.mustBeAssigned(u, v); if (v.st !== 'IN_EXAM') throw E(409, 'Mulai pemeriksaan dulu');
  const old = q1('SELECT locked FROM records WHERE visit=?', v.id); if (old && old.locked) throw E(409, 'Rekam medis sudah dikunci');
  const icd = find(b.dx);
  tx(() => { run('DELETE FROM records WHERE visit=?', v.id); run('INSERT INTO records(visit,s,o,a,p,dx_code,dx_name,at) VALUES(?,?,?,?,?,?,?,?)', v.id, str(b.s, 1000, 1), str(b.o, 1000), str(b.a, 500), str(b.p, 1000), icd[0], icd[1], now()); saveTreatment(v.id, b.procs) });
  au(u, 'record.saved', v.id);
};
exports.finish = (u, id) => {
  const v = V.load(id); V.mustBeAssigned(u, v); if (v.st !== 'IN_EXAM') throw E(409, 'Kunjungan tidak sedang diperiksa');
  if (!q1('SELECT visit FROM records WHERE visit=?', v.id)) throw E(409, 'Isi rekam medis dulu');
  const rx = q1('SELECT id FROM rx WHERE visit=?', v.id);
  tx(() => { run('UPDATE records SET locked=1,signed_by=? WHERE visit=?', u.id, v.id); const inv = forVisit(v); toNext(v.id, !!rx); if (!rx) run("UPDATE invoices SET st='UNPAID' WHERE id=?", inv) });
  au(u, 'record.signed', v.id); N.examDone(v.pid, !!rx);
};
