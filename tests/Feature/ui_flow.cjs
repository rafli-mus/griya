// Uji tampilan di jsdom: semua halaman publik, portal 8 peran, alur klinik lewat klik, dan editor halaman (page builder).
// Butuh: npm i jsdom (di folder sementara) dan server berjalan; set TEST_URL dan JSDOM_PATH.
const { JSDOM, VirtualConsole } = require(process.env.JSDOM_PATH || 'jsdom');
const BASE = process.env.TEST_URL || 'http://localhost:3112'; const errs = []; let pass = 0, fail = 0;
const ok = (n, c, x) => { c ? pass++ : (fail++, console.log('FAIL', n, x || '')); if (process.env.VERBOSE) console.log(c ? 'ok  ' : 'FAIL', n) };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function client() {
  let jar = ''; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const html = await (await fetch(BASE + '/')).text();
  const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, '').replace(/<link[^>]*>/g, ''), { url: BASE + '/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window; w.fetch = async (u, o = {}) => { const r = await fetch(new URL(u, BASE), { ...o, headers: { ...(o.headers || {}), cookie: jar } }); const sc = r.headers.get('set-cookie'); if (sc) jar = sc.split(';')[0]; return r };
  w.matchMedia = () => ({ matches: true }); w.scrollTo = () => {}; w.confirm = () => true; w.prompt = () => 'alasan klinis uji'; w.open = () => null;
  for (const f of ['js/site.js', 'js/app.js']) { const src = (await (await fetch(BASE + '/' + f)).text()).split('\n').filter(l => !l.startsWith('setInterval(')).join('\n'); const sc = w.document.createElement('script'); sc.textContent = src; w.document.body.appendChild(sc) }
  await sleep(400); return w;
}
const T = async (w, h) => { w.location.hash = '#/' + h; await sleep(160) };
const app = w => w.document.getElementById('app').textContent;
const btnList = (w, scope) => [...(scope || w.document).querySelectorAll('button,a.b')];
const click = async (w, txt, scope, exact) => { const b = btnList(w, scope).find(x => exact ? x.textContent.trim() === txt : x.textContent.includes(txt)); if (!b) return false; b.click(); await sleep(220); return true };
const set = (w, sel, val) => { const e = typeof sel === 'string' && !sel.match(/[\[\.]/) ? w.document.getElementById(sel) : w.document.querySelector(sel); if (!e) throw new Error('no ' + sel); e.value = val; e.dispatchEvent(new w.Event('input', { bubbles: true })); return e };
const login = async (w, e, p) => { await T(w, 'login'); set(w, 'le', e); set(w, 'lp', p); await click(w, 'Masuk'); await sleep(150) };
(async () => {
  const g = await client();
  for (const r of ['', 'profil', 'layanan', 'dokter', 'artikel', 'faq', 'kontak', 'antrian', 'pengaduan', 'login', 'cari', 'daftar']) { await T(g, r); ok('public /' + r, app(g).length > 150, r) }
  await T(g, ''); ok('home hero + dokter + layanan', /Rumah kedua untuk kesehatan keluarga Anda/.test(app(g)) && /Ratna/.test(app(g)) && /Ruang-ruang di Griya Sehat/.test(app(g)));
  await T(g, 'kontak'); ok('contact block', /Jam operasional/.test(app(g)));
  await T(g, 'p/tidak-ada'); ok('unknown custom page -> not found', /tidak ditemukan/i.test(app(g)));
  await T(g, 'cari'); set(g, 'sq', 'umum'); await click(g, 'Cari', null, true); ok('search finds service', /Poli Umum/.test(app(g)), app(g).slice(0, 200));
  await T(g, 'daftar'); ok('booking requires login', /login atau buat akun/i.test(app(g)));
  const mb = g.document.querySelector('.mb'); ok('mobile menu button exists', !!mb); mb.click(); ok('menu toggles open', g.document.getElementById('mn').classList.contains('open'));
  // daftar akun + booking
  const P = await client(); await T(P, 'login'); set(P, 'rn', 'Dewi Uji'); set(P, 're', 'dewi@x.com'); set(P, 'rh', '081200001111'); set(P, 'rp', 'rahasia123'); P.document.getElementById('rc').checked = true; await click(P, 'Buat akun');
  ok('register -> portal', /Halo, Dewi Uji/.test(app(P)), app(P).slice(0, 120));
  await T(P, 'daftar'); await click(P, 'Poli Umum'); await click(P, 'dr. Ratna');
  const dt = btnList(P).find(c => c.classList.contains('chip') && /(Sen|Sel|Rab|Kam|Jum)/.test(c.textContent) && /\d/.test(c.textContent));
  if (dt) { dt.click(); await sleep(250); const jm = btnList(P).find(c => c.classList.contains('chip') && /^\d\d:\d\d$/.test(c.textContent.trim()) && !c.disabled); jm.click(); await sleep(250); await click(P, 'Konfirmasi janji'); ok('ticket shown', /Nomor antrian/.test(app(P)), app(P).slice(0, 150)) } else ok('weekday available (skip on weekend)', true);
  // portal tiap peran
  const roles = [['admin@griyasehat.id', 'admin123', 'admin'], ['superadmin@griyasehat.id', 'super123', 'superadmin'], ['dokter1@griyasehat.id', 'dokter123', 'dokter-panel'], ['perawat@griyasehat.id', 'staff123', 'staff'], ['pendaftaran@griyasehat.id', 'daftar123', 'pendaftaran'], ['farmasi@griyasehat.id', 'farmasi123', 'farmasi'], ['kasir@griyasehat.id', 'kasir123', 'kasir'], ['budi@example.com', 'pasien123', 'pasien']];
  for (const [e, p, r] of roles) {
    const w = await client(); await login(w, e, p); ok('login ' + r, /Panel/.test(app(w)), app(w).slice(0, 100)); await T(w, r); ok('portal ' + r, app(w).length > 200);
    if (r === 'admin' || r === 'superadmin') { for (const t of ['Janji', 'Situs Publik', 'Laporan', 'Master data', 'Artikel', 'Pengaduan', 'Pengguna', 'Audit', ...(r === 'superadmin' ? ['Akses darurat', 'Backup'] : [])]) { await click(w, t); ok(r + ' tab ' + t, app(w).length > 200) }
      await click(w, 'Laporan'); await click(w, 'Tampilkan laporan'); ok(r + ' report', /Kunjungan per layanan/.test(app(w)));
      await click(w, 'Audit'); ok(r + ' audit paginated', /Halaman 1 dari/.test(app(w))); await click(w, 'Pengaduan'); ok(r + ' complaint assign select', !!w.document.querySelector('select[id^="ca"]') || /Belum ada pengaduan/.test(app(w))) }
    if (r === 'superadmin') { await click(w, 'Backup'); await click(w, 'Buat backup sekarang'); ok('backup listed', /\.db/.test(app(w))) }
    if (r === 'pendaftaran') { await click(w, 'Pasien walk-in'); ok('walk-in tab', /Pasien baru/.test(app(w))); await click(w, 'Data pasien'); ok('patients tab', /RM-/.test(app(w))) }
    if (r === 'farmasi') { await click(w, 'Stok dan batch'); ok('stock tab', /Terima stok/.test(app(w))) }
    if (r === 'pasien') { ok('portal has sidebar tabs', !!w.document.querySelector('.portal > .ptabs')) }
    ok('no junk text ' + r, !/undefined|NaN|\[object/.test(app(w)), (app(w).match(/.{20}(undefined|NaN|\[object).{20}/) || [''])[0]);
  }
  // alur klinik lewat klik
  const PD = await client(); await login(PD, 'pendaftaran@griyasehat.id', 'daftar123'); await T(PD, 'pendaftaran'); await click(PD, 'Pasien walk-in'); set(PD, 'wn', 'Rina Walkin'); await click(PD, 'Simpan pasien');
  const sel = PD.document.getElementById('wp'); [...sel.options].find(o => /Rina Walkin/.test(o.textContent)).selected = true; [...PD.document.getElementById('wd').options].forEach(o => o.selected = /Hendrik/.test(o.textContent));
  await click(PD, 'Daftarkan dan terbitkan antrian'); const row = [...PD.document.querySelectorAll('tr')].find(r => /Rina Walkin/.test(r.textContent)); ok('walk-in row', !!row); await click(PD, 'Check-in', row);
  const ST = await client(); await login(ST, 'perawat@griyasehat.id', 'staff123'); await T(ST, 'staff'); ok('staff sees Rina', /Rina Walkin/.test(app(ST))); await click(ST, 'Ukur tanda vital'); set(ST, 'v1', '125'); set(ST, 'v2', '80'); set(ST, 'v4', '36.8'); await click(ST, 'Simpan tanda vital');
  const DK = await client(); await login(DK, 'dokter4@griyasehat.id', 'dokter123'); await T(DK, 'dokter-panel'); ok('doctor sees Rina', /Rina Walkin/.test(app(DK)));
  ok('skip button available', btnList(DK).some(b => b.textContent.trim() === 'Lewati')); await click(DK, 'Lewati', null, true); await click(DK, 'Buka'); await click(DK, 'Mulai pemeriksaan'); ok('exam form', /Rekam medis \(SOAP\)/.test(app(DK)), app(DK).slice(0, 200));
  set(DK, 'rs', 'Cek kesehatan rutin'); set(DK, 'ro', 'Baik'); set(DK, 'rd', 'Z00.1'); set(DK, 'rpl', 'Pola hidup sehat'); await click(DK, 'Simpan catatan'); set(DK, 'xf', '2x sehari'); set(DK, 'xo', '500 mg'); set(DK, 'xq', '6'); await click(DK, '+ Tambah'); await click(DK, 'Selesai dan tanda tangani'); ok('exam finished', !/Rekam medis \(SOAP\)/.test(app(DK)), app(DK).slice(0, 150));
  const FM = await client(); await login(FM, 'farmasi@griyasehat.id', 'farmasi123'); await T(FM, 'farmasi'); ok('pharmacy sees Rina rx', /Rina Walkin/.test(app(FM))); await click(FM, 'Verifikasi'); await click(FM, 'Serahkan obat'); ok('dispensed', /Obat diserahkan/.test(app(FM)));
  const KS = await client(); await login(KS, 'kasir@griyasehat.id', 'kasir123'); await T(KS, 'kasir'); ok('cashier sees invoice', /Rina Walkin/.test(app(KS))); await click(KS, 'Terima pembayaran'); ok('paid', /Lunas/.test(app(KS)), app(KS).slice(0, 150));
  // editor halaman publik
  const AD = await client(); await login(AD, 'admin@griyasehat.id', 'admin123'); await T(AD, 'admin'); await click(AD, 'Situs Publik');
  ok('builder open + live preview', /Pratinjau langsung/.test(app(AD)) && !!AD.document.getElementById('pv'));
  await click(AD, 'Tentang Klinik Griya Sehat', null, true); const n0 = AD.document.querySelectorAll('.sed').length; ok('profil sections listed', n0 >= 4, n0);
  set(AD, 'input[oninput^="edp(\'title\'"]', 'Profil Uji Editor'); ok('preview updates live', /Profil Uji Editor/.test(AD.document.getElementById('pv').textContent));
  await click(AD, 'Teks', null, true); ok('section added', AD.document.querySelectorAll('.sed').length === n0 + 1);
  { const si = AD.document.querySelectorAll('.sed'); const e = si[si.length - 1].querySelector('input[oninput*="\'title\'"]'); e.value = 'Bagian Baru Uji'; e.dispatchEvent(new AD.Event('input', { bubbles: true })) }
  await click(AD, 'Simpan dan tayangkan'); const G2 = await client(); await T(G2, 'profil'); ok('public shows edited title + new section', /Profil Uji Editor/.test(app(G2)) && /Bagian Baru Uji/.test(app(G2)), app(G2).slice(0, 200));
  set(AD, 'ns', 'promo-uji'); set(AD, 'nt2', 'Promo Uji'); await click(AD, '+ Halaman baru'); ok('custom page created in editor', /Promo Uji/.test(app(AD)));
  const pub = AD.document.querySelector('input[onchange^="edp(\'published\'"]'); pub.checked = true; pub.dispatchEvent(new AD.Event('change', { bubbles: true })); await click(AD, 'Simpan dan tayangkan');
  const G3 = await client(); await T(G3, 'p/promo-uji'); ok('custom page public at #/p/slug', /Promo Uji/.test(app(G3)) && /Tulis isi halaman/.test(app(G3)), app(G3).slice(0, 150));
  await click(AD, 'Menu dan footer'); set(AD, 'input[oninput^="snv(0,\'label\'"]', 'Klinik Kami'); await click(AD, 'Simpan menu dan footer'); const G4 = await client(); ok('nav label changed publicly', /Klinik Kami/.test(G4.document.getElementById('mn').textContent), G4.document.getElementById('mn').textContent.slice(0, 80));
  await click(AD, 'Identitas dan kontak'); set(AD, 'input[oninput^="sid(\'name\'"]', 'Griya Sehat Uji UI'); set(AD, 'input[type="color"]', '#0e9f6e'); await click(AD, 'Simpan identitas dan kontak');
  const G5 = await client(); ok('identity + accent applied', G5.document.title.includes('Griya Sehat Uji UI') && G5.document.documentElement.style.getPropertyValue('--or') === '#0e9f6e', G5.document.title);
  console.log('JS errors:', errs.length ? errs : 'none'); console.log(`UI PASS ${pass} FAIL ${fail}`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e.stack); process.exit(1) });
