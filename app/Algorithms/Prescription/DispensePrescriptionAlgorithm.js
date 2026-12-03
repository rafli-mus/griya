// Algoritma penyerahan obat (transaksi): resep harus VERIFIED -> tiap item: potong stok FEFO, catat batch yang dipakai,
// tambah item obat ke tagihan -> hitung ulang -> tagihan UNPAID, resep DISPENSED, kunjungan WAIT_PAYMENT -> notifikasi.
const { q1, qa, run, tx, now } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
const { fefo } = require('../Pharmacy/StockOutAlgorithm');
const { recalc } = require('../Billing/CalculateBillingAlgorithm');
const N = require('../Notification/PrescriptionNotificationAlgorithm');
exports.dispense = (u, id) => {
  const r = q1('SELECT * FROM rx WHERE id=?', id); if (!r) throw E(404, 'Resep tidak ditemukan'); if (r.st !== 'VERIFIED') throw E(409, 'Resep harus diverifikasi dulu');
  const v = V.load(r.visit);
  tx(() => {
    const inv = q1('SELECT * FROM invoices WHERE visit=?', v.id);
    for (const it of qa('SELECT i.*,d.name,d.price FROM rx_items i JOIN drugs d ON d.id=i.drug WHERE i.rx=?', r.id)) {
      fefo(it.drug, it.qty, it.name, 'rx#' + r.id, u.id).forEach(x => run('INSERT INTO disp_items(rx,item,batch,qty,by_,at) VALUES(?,?,?,?,?,?)', r.id, it.id, x.batch, x.qty, u.id, now()));
      run("INSERT INTO inv_items(inv,kind,descr,qty,price) VALUES(?,'obat',?,?,?)", inv.id, it.name, it.qty, it.price);
    }
    recalc(inv.id); run("UPDATE invoices SET st='UNPAID' WHERE id=?", inv.id); run("UPDATE rx SET st='DISPENSED' WHERE id=?", r.id); run("UPDATE visits SET st='WAIT_PAYMENT' WHERE id=?", v.id);
  });
  au(u, 'prescription.dispensed', r.id); N.ready(v.pid);
};
