// Algoritma stok keluar FEFO (First Expired, First Out): ambil batch yang belum kedaluwarsa, urut kedaluwarsa terdekat,
// kurangi qty per batch, catat mutasi OUT. Kurang stok -> 409 (transaksi pemanggil dibatalkan seluruhnya).
const { qa, run, today, now } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
exports.fefo = (drugId, qty, name, ref, userId) => {
  let need = qty; const used = [];
  for (const b of qa('SELECT * FROM batches WHERE drug=? AND qty>0 AND expiry>=? ORDER BY expiry', drugId, today())) {
    const take = Math.min(b.qty, need); run('UPDATE batches SET qty=qty-? WHERE id=?', take, b.id);
    run("INSERT INTO stock_moves(batch,type,qty,ref,by_,at) VALUES(?,'OUT',?,?,?,?)", b.id, take, ref, userId, now()); used.push({ batch: b.id, qty: take }); need -= take; if (!need) break;
  }
  if (need > 0) throw E(409, `Stok tidak cukup: ${name} (kurang ${need})`);
  return used;
};
