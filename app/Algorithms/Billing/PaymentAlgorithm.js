// Algoritma pembayaran (transaksi): tagihan harus UNPAID/PARTIAL -> metode sah -> jumlah <= sisa
// -> catat pembayaran -> paid += jumlah; lunas => PAID, kunjungan + janji COMPLETED. Mendukung cicilan.
const { q1, run, tx, today, now } = require('../../Models/Database');
const { E, int, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
const { complete } = require('../Queue/CompleteQueueAlgorithm');
const N = require('../Notification/PaymentNotificationAlgorithm');
exports.pay = (u, id, b) => {
  const out = tx(() => {
    const i = q1('SELECT * FROM invoices WHERE id=?', id); if (!i) throw E(404, 'Tagihan tidak ditemukan');
    if (!['UNPAID', 'PARTIAL'].includes(i.st)) throw E(409, 'Tagihan tidak bisa dibayar');
    if (!['Tunai', 'Transfer', 'QRIS', 'Debit'].includes(b.method)) throw E(400, 'Metode tidak valid');
    const amt = int(b.amount, 1, 1e9); if (amt > i.total - i.paid) throw E(400, 'Jumlah melebihi sisa tagihan');
    run('INSERT INTO payments(inv,method,amount,ref,by_,at,d) VALUES(?,?,?,?,?,?,?)', i.id, b.method, amt, str(b.ref, 60), u.id, now(), today());
    const paid = i.paid + amt, st = paid >= i.total ? 'PAID' : 'PARTIAL'; run('UPDATE invoices SET paid=?,st=? WHERE id=?', paid, st, i.id);
    if (st === 'PAID') { const v = V.load(i.visit); complete(v.id, v.appt) }
    return { st, pid: i.pid, number: i.number };
  });
  au(u, 'payment.received', id, b.method + ' ' + b.amount); N.received(out.pid, out.number, out.st); return out;
};
