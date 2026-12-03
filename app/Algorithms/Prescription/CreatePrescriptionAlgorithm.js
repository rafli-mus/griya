// Algoritma buat resep: kunjungan IN_EXAM -> resep belum diproses farmasi -> tiap obat valid/aktif
// -> cek alergi pasien terhadap nama obat -> bila cocok, BLOKIR (409) kecuali dokter mengisi alasan override
// -> (transaksi) ganti resep lama, simpan item -> audit.
const { q1, run, tx, now } = require('../../Models/Database');
const { E, str, int } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
exports.submit = (u, id, b) => {
  const v = V.load(id); V.mustBeAssigned(u, v); if (v.st !== 'IN_EXAM') throw E(409, 'Mulai pemeriksaan dulu');
  const ex = q1('SELECT * FROM rx WHERE visit=?', v.id); if (ex && !['SUBMITTED', 'REJECTED'].includes(ex.st)) throw E(409, 'Resep sudah diproses farmasi');
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 15); if (!items.length) throw E(400, 'Tambahkan minimal satu obat');
  const al = (q1('SELECT allergies FROM patients WHERE id=?', v.pid).allergies || '').toLowerCase().split(/[,;]/).map(x => x.trim()).filter(x => x.length >= 3);
  const warn = [];
  const clean = items.map(x => { const d = q1('SELECT * FROM drugs WHERE id=? AND active=1', x.drug); if (!d) throw E(400, 'Obat tidak valid'); const hit = al.find(a => d.name.toLowerCase().includes(a)); if (hit) warn.push(d.name + ' (alergi: ' + hit + ')'); return { drug: d.id, dose: str(x.dose, 40), freq: str(x.freq, 40, 1), days: int(x.days || 1, 1, 90), qty: int(x.qty, 1, 500), instr: str(x.instr, 100) } });
  if (warn.length && !(b.force && str(b.reason, 200, 3))) throw E(409, 'PERINGATAN ALERGI: ' + warn.join('; ') + '. Isi alasan dan konfirmasi untuk melanjutkan.');
  tx(() => {
    if (ex) { run('DELETE FROM rx_items WHERE rx=?', ex.id); run('DELETE FROM rx WHERE id=?', ex.id) }
    const rid = run("INSERT INTO rx(visit,dr,st,note,created) VALUES(?,?,'SUBMITTED',?,?)", v.id, v.dr, warn.length ? 'Override alergi: ' + str(b.reason, 200) : '', now()).lastInsertRowid;
    clean.forEach(x => run('INSERT INTO rx_items(rx,drug,dose,freq,days,qty,instr) VALUES(?,?,?,?,?,?,?)', rid, x.drug, x.dose, x.freq, x.days, x.qty, x.instr));
  });
  au(u, 'prescription.submitted', v.id, warn.length ? 'override alergi' : '');
};
