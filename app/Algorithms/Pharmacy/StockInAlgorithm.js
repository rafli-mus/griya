// Algoritma stok masuk: obat harus ada -> kedaluwarsa format YYYY-MM-DD -> (transaksi) buat batch + mutasi IN -> audit.
const { q1, run, tx, now } = require('../../Models/Database');
const V = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.receive = (u, drugId, b) => {
  if (!q1('SELECT id FROM drugs WHERE id=?', drugId)) throw V.E(404, 'Obat tidak ditemukan');
  if (!/^\d{4}-\d\d-\d\d$/.test(b.expiry || '')) throw V.E(400, 'Format kedaluwarsa YYYY-MM-DD');
  const qty = V.int(b.qty, 1, 1e6);
  tx(() => { const id = run('INSERT INTO batches(drug,batch_no,expiry,qty) VALUES(?,?,?,?)', drugId, V.str(b.batch_no, 30, 1), b.expiry, qty).lastInsertRowid; run("INSERT INTO stock_moves(batch,type,qty,ref,by_,at) VALUES(?,'IN',?,'penerimaan',?,?)", id, qty, u.id, now()) });
  au(u, 'stock.received', drugId, qty);
};
