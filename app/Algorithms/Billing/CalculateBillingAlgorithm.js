// Algoritma hitung tagihan: subtotal = jumlah (qty x harga) semua item; total = subtotal (diskon belum dipakai di MVP).
// Harga disalin ke item saat tagihan dibuat, jadi perubahan tarif tidak mengubah tagihan lama.
const { q1, run } = require('../../Models/Database');
exports.recalc = id => { const s = q1('SELECT COALESCE(SUM(qty*price),0) s FROM inv_items WHERE inv=?', id).s; run('UPDATE invoices SET subtotal=?,total=? WHERE id=?', s, s, id); return s };
