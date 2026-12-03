// Algoritma tindakan: ganti daftar tindakan kunjungan (maks. 10), harga tindakan disalin saat itu juga.
const { q1, run } = require('../../Models/Database');
const { E, int } = require('../Security/ValidationAlgorithm');
exports.save = (visitId, input) => {
  const procs = (Array.isArray(input) ? input : []).slice(0, 10).map(x => ({ id: int(x.id, 1, 1e6), qty: int(x.qty || 1, 1, 20) }));
  run('DELETE FROM visit_procs WHERE visit=?', visitId);
  procs.forEach(x => { const p = q1('SELECT * FROM procs WHERE id=?', x.id); if (!p) throw E(400, 'Tindakan tidak valid'); run('INSERT INTO visit_procs(visit,proc,qty,price) VALUES(?,?,?,?)', visitId, p.id, x.qty, p.price) });
};
