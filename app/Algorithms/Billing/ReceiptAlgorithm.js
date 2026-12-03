// Algoritma kuitansi: susun data cetak (identitas pasien, item, total, rincian pembayaran) dari satu tagihan.
const { q1, qa } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
exports.build = id => {
  const i = q1('SELECT i.*,p.name pt,p.no_rm FROM invoices i JOIN patients p ON p.id=i.pid WHERE i.id=?', id); if (!i) throw E(404, 'Tagihan tidak ditemukan');
  return { ...i, items: qa('SELECT * FROM inv_items WHERE inv=?', id), pays: qa('SELECT method,amount,at FROM payments WHERE inv=?', id) };
};
