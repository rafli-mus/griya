// Algoritma buat tagihan: tagihan DRAFT -> nomor INV-YYYYMM-0001 -> item konsultasi (harga layanan) + item tindakan
// -> hitung total. Item obat ditambahkan nanti saat farmasi menyerahkan obat.
const { q1, qa, run, today, now } = require('../../Models/Database');
const { recalc } = require('./CalculateBillingAlgorithm');
exports.forVisit = v => {
  const a = q1('SELECT * FROM appts WHERE id=?', v.appt), sv = q1('SELECT * FROM services WHERE id=?', a.sv);
  const id = run("INSERT INTO invoices(visit,pid,st,created,subtotal,total) VALUES(?,?,'DRAFT',?,0,0)", v.id, v.pid, now()).lastInsertRowid;
  run('UPDATE invoices SET number=? WHERE id=?', `INV-${today().slice(0, 7).replace('-', '')}-${String(id).padStart(4, '0')}`, id);
  run("INSERT INTO inv_items(inv,kind,descr,qty,price) VALUES(?,'layanan',?,1,?)", id, 'Konsultasi ' + sv.name, sv.price);
  qa('SELECT vp.*,p.name FROM visit_procs vp JOIN procs p ON p.id=vp.proc WHERE vp.visit=?', v.id).forEach(x => run("INSERT INTO inv_items(inv,kind,descr,qty,price) VALUES(?,'tindakan',?,?,?)", id, x.name, x.qty, x.price));
  recalc(id); return id;
};
