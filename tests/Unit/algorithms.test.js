// Uji unit algoritma murni dengan database sementara (node --test tests/Unit).
const test = require('node:test'), assert = require('node:assert'), os = require('os'), path = require('path'), fs = require('fs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg-')); process.env.STORAGE_DIR = dir; process.env.TZ = 'Asia/Jakarta';
const { db, q1, run, today } = require('../../app/Models/Database');
require('../../database/migrations/001_init').up(db); require('../../database/seeders/DemoSeeder').seedIfEmpty();
const V = require('../../app/Algorithms/Security/ValidationAlgorithm');
const { paginate } = require('../../app/Algorithms/System/PaginationAlgorithm');
const { nextNumber } = require('../../app/Algorithms/Queue/GenerateQueueAlgorithm');
const { fefo } = require('../../app/Algorithms/Pharmacy/StockOutAlgorithm');
const { format } = require('../../app/Algorithms/Patient/MedicalRecordNumberAlgorithm');
const A = require('../../app/Algorithms/Security/AuthenticationAlgorithm');
const Site = require('../../app/Services/SiteContentService');
const { low } = require('../../app/Algorithms/Pharmacy/LowStockAlgorithm');
test('validasi: str/int/num', () => { assert.throws(() => V.str('', 5, 1)); assert.equal(V.str('  ab ', 5), 'ab'); assert.throws(() => V.int(1.5, 0, 9)); assert.throws(() => V.num('999', 0, 100)); assert.equal(V.num('', 0, 1), null) });
test('validasi: html dibersihkan & url aman', () => { assert.ok(!/script|onclick|javascript/i.test(V.sanitizeHtml('<p onclick="x()">a</p><script>1</script><a href="javascript:alert(1)">z</a>'))); assert.equal(V.safeUrl('javascript:1'), ''); assert.equal(V.safeUrl('#/daftar'), '#/daftar') });
test('nomor RM berformat 5 digit', () => assert.equal(format(7), 'RM-00007'));
test('password hash unik & terverifikasi', () => { const h1 = A.hash('rahasia123'), h2 = A.hash('rahasia123'); assert.notEqual(h1, h2); assert.ok(A.check('rahasia123', h1)); assert.ok(!A.check('salah', h1)) });
test('pembatas login mengunci setelah 5 gagal', () => { for (let i = 0; i < 5; i++) A.fail('k1'); assert.ok(A.locked('k1')); A.clear('k1'); assert.ok(!A.locked('k1')) });
test('nomor antrean bertambah per dokter+tanggal', () => { const d = today(1); assert.equal(nextNumber(1, d, 'U'), 'U-01'); run("INSERT INTO appts(pid,dr,sv,dt,jm,st,q) VALUES(1,1,1,?,'08:00','PENDING','U-01')", d); assert.equal(nextNumber(1, d, 'U'), 'U-02'); assert.equal(nextNumber(2, d, 'G'), 'G-01') });
test('paginasi: batas halaman & total', () => { const r = paginate('SELECT id FROM users', [], { page: 999, per: 5, order: 'ORDER BY id' }); assert.equal(r.page, r.pages); assert.ok(r.total >= 10 && r.rows.length > 0); assert.equal(paginate('SELECT id FROM users', [], { page: -3, per: 1000 }).per, 100) });
test('FEFO: batch kedaluwarsa terdekat keluar dulu & stok kurang ditolak', () => {
  const id = run("INSERT INTO drugs(code,name,unit,price) VALUES('T1','Obat Uji','tab',100)").lastInsertRowid;
  const near = run('INSERT INTO batches(drug,batch_no,expiry,qty) VALUES(?,?,?,?)', id, 'N', today(10), 5).lastInsertRowid, far = run('INSERT INTO batches(drug,batch_no,expiry,qty) VALUES(?,?,?,?)', id, 'F', today(200), 20).lastInsertRowid;
  run('INSERT INTO batches(drug,batch_no,expiry,qty) VALUES(?,?,?,?)', id, 'EXP', today(-5), 50);
  const used = fefo(id, 8, 'Obat Uji', 't', 1); assert.deepEqual(used.map(u => [u.batch, u.qty]), [[near, 5], [far, 3]]);
  assert.equal(q1('SELECT qty FROM batches WHERE id=?', near).qty, 0); assert.throws(() => fefo(id, 1000, 'Obat Uji', 't', 1), /Stok tidak cukup/);
});
test('stok menipis memperhitungkan batch kedaluwarsa', () => { const id = run("INSERT INTO drugs(code,name,unit,price,min_stock) VALUES('T2','Obat Kadaluarsa','tab',1,10)").lastInsertRowid; run('INSERT INTO batches(drug,batch_no,expiry,qty) VALUES(?,?,?,?)', id, 'X', today(-1), 100); assert.ok(low().some(x => x.n === 'Obat Kadaluarsa')) });
test('CMS: normalisasi halaman menolak jenis tak dikenal & memotong data', () => {
  assert.throws(() => Site.normalizePage({ title: 't', sections: [{ type: 'evil' }] })); const p = Site.normalizePage({ title: 'T', sections: [{ type: 'cards', title: 'x', items: Array(40).fill({ title: 'a' }) }] }); assert.equal(p.sections[0].items.length, 24);
  assert.throws(() => Site.normalizePage({ title: '', sections: [] })); assert.throws(() => Site.normalizePage({ title: 't', sections: Array(41).fill({ type: 'text' }) }));
});
test('CMS: bawaan lengkap & pengaturan dinormalkan', () => { assert.ok(['home', 'profil', 'layanan', 'dokter', 'artikel', 'faq', 'kontak'].every(k => Site.DEFAULT_PAGES[k])); const s = Site.normalizeSettings({ identity: { accent: 'bukan-warna' }, nav: [{ label: 'A', url: 'javascript:1' }, { label: 'B', url: '#/x' }] }); assert.equal(s.identity.accent, '#F08A00'); assert.equal(s.nav.length, 1) });
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
