// CMS situs publik (setara "Editor UI Halaman Publik" di SISPENA, dibuat lebih lengkap).
// Algoritma: halaman = JSON {title, subtitle, badge, published, sections[]}. Section punya jenis (teks, kartu, gambar+teks, ajakan,
// FAQ, langkah, HTML, plus blok dinamis dari database: layanan, dokter, artikel, papan antrean, kontak).
// Simpan: normalisasi ketat (jenis diizinkan, panjang dibatasi, HTML dibersihkan, URL aman) -> simpan ke site_pages -> audit.
// Baca: data tersimpan menggantikan bawaan; jika belum pernah diedit, dipakai bawaan di bawah.
const { q1, qa, run, now } = require('../Models/Database');
const V = require('../Algorithms/Security/ValidationAlgorithm');
const { au } = require('../Algorithms/Security/AuditLogAlgorithm');
const TYPES = ['hero', 'quick', 'stats', 'steps', 'text', 'html', 'cards', 'image_text', 'image', 'cta', 'faq', 'services', 'doctors', 'articles', 'board', 'contact'];
const rid = () => Math.random().toString(36).slice(2, 9);
const B = (label, url) => ({ label, url });
const I = (title, description = '', extra = {}) => ({ title, description, ...extra });
const sec = (type, title, o = {}) => ({ id: rid(), type, title, background: 'plain', ...o });
const DEFAULT_SETTINGS = {
  identity: { name: 'Klinik Griya Sehat', tagline: 'Kesehatan Anda, prioritas kami.', logo: 'assets/logo.jpg', whatsapp: '', accent: '#F08A00' },
  contact: { address: 'Alamat klinik diisi sesuai data resmi.', phone: '', email: '', hours: 'Senin-Sabtu, 08.00-16.00 (sesuaikan)' },
  nav: [['Profil', '#/profil'], ['Layanan', '#/layanan'], ['Dokter', '#/dokter'], ['Artikel', '#/artikel'], ['Antrian', '#/antrian'], ['Bantuan', '#/faq'], ['Kontak', '#/kontak']].map(([label, url]) => ({ label, url, visible: true })),
  footer: { about: 'Pelayanan kesehatan yang dekat, tertib, dan terdokumentasi. Data kesehatan hanya tampil untuk pemilik akses.', links: [['Profil', '#/profil'], ['Layanan', '#/layanan'], ['Dokter', '#/dokter'], ['Artikel', '#/artikel'], ['Bantuan', '#/faq'], ['Pengaduan', '#/pengaduan'], ['Portal SIGRIYA', '#/login']].map(([label, url]) => B(label, url)), copyright: '\u00a9 2026 Klinik Griya Sehat.' }
};
const DEFAULT_PAGES = {
  home: { title: 'Beranda', subtitle: '', badge: '', published: true, sections: [
    sec('hero', 'Rumah kedua untuk kesehatan keluarga Anda.', { content: '<p>Reservasi dari rumah, datang tepat waktu, dan selesai tanpa antre panjang. Dari pemeriksaan sampai obat dan pembayaran, semuanya tertata di satu tempat yang hangat.</p>', buttons: [B('Buat janji', '#/daftar'), B('Lihat layanan', '#/layanan')], badges: ['Daftar online', 'Antrian langsung', 'Rekam medis digital'], showBoard: true }),
    sec('quick', '', { items: [I('Buat janji', '', { url: '#/daftar', icon: '\ud83d\udcc5' }), I('Jadwal dokter', '', { url: '#/dokter', icon: '\ud83e\ude7a' }), I('Layanan', '', { url: '#/layanan', icon: '\ud83d\udc8a' }), I('Cek antrian', '', { url: '#/antrian', icon: '\ud83c\udfab' }), I('Kontak', '', { url: '#/kontak', icon: '\ud83d\udccd' })] }),
    sec('stats', ''),
    sec('steps', 'Satu kunjungan, tujuh langkah yang jelas', { background: 'soft', items: ['Daftar', 'Pilih dokter dan jam', 'Konfirmasi', 'Check-in dan antrian', 'Pemeriksaan', 'Resep dan obat', 'Pembayaran'].map(t => I(t)) }),
    sec('services', 'Ruang-ruang di Griya Sehat', { limit: 4 }),
    sec('doctors', 'Orang-orang di balik pintu', { background: 'soft' }),
    sec('articles', 'Pengumuman', { filter: 'pengumuman', limit: 3 }),
    sec('cta', 'Pintu kami terbuka. Reservasi dalam satu menit.', { background: 'accent', content: '<p>Pilih dokter, pilih jam, dan nomor antrian Anda langsung terbit.</p>', buttons: [B('Buat janji', '#/daftar')] })] },
  profil: { title: 'Tentang Klinik Griya Sehat', subtitle: 'Pelayanan kesehatan dekat dengan keluarga, tertib, dan terdokumentasi.', badge: 'Profil Klinik', published: true, sections: [
    sec('image_text', 'Siapa kami', { content: '<p>Griya Sehat adalah klinik yang menghadirkan pelayanan kesehatan dekat dengan keluarga, dengan pendaftaran dan catatan kunjungan yang tertib.</p><p>Sesuaikan teks ini dengan sejarah dan profil resmi klinik.</p>', image: 'assets/logo.jpg', imagePosition: 'right' }),
    sec('cards', 'Visi dan misi', { background: 'soft', items: [I('Visi', 'Menjadi klinik pilihan keluarga yang ramah, tepercaya, dan mudah diakses.', { icon: '\ud83c\udfaf' }), I('Misi', 'Melayani dengan cepat dan santun, mencatat kunjungan dengan rapi, serta menjaga kerahasiaan data pasien.', { icon: '\ud83e\udd1d' })] }),
    sec('cards', 'Fasilitas', { items: [I('Ruang periksa', 'Ruang privat dan bersih.', { icon: '\ud83e\ude7a' }), I('Ruang tunggu', 'Nyaman, dengan papan antrian.', { icon: '\ud83e\ude91' }), I('Laboratorium', 'Pemeriksaan dasar di tempat.', { icon: '\ud83e\uddea' }), I('Farmasi', 'Resep digital dan obat tersedia.', { icon: '\ud83d\udc8a' })] }),
    sec('text', 'Legalitas', { background: 'soft', content: '<p>Nomor izin klinik, STR, dan SIP tenaga kesehatan ditampilkan di sini sesuai dokumen resmi.</p>' })] },
  layanan: { title: 'Layanan Kesehatan', subtitle: 'Pilih layanan, lalu buat janji dengan dokter yang praktik.', badge: 'Layanan', published: true, sections: [sec('services', '')] },
  dokter: { title: 'Dokter dan Tenaga Kesehatan', subtitle: 'Jadwal praktik dan layanan setiap dokter.', badge: 'Dokter', published: true, sections: [sec('doctors', '')] },
  artikel: { title: 'Artikel dan Pengumuman', subtitle: 'Informasi kesehatan dan kabar terbaru dari klinik.', badge: 'Informasi', published: true, sections: [sec('articles', '', { filter: 'all', limit: 24 })] },
  faq: { title: 'Bantuan dan FAQ', subtitle: 'Jawaban untuk pertanyaan yang sering diajukan.', badge: 'Bantuan', published: true, sections: [
    sec('faq', '', { items: [I('Bagaimana cara mendaftar online?', 'Buat akun pasien, pilih Buat janji, lalu pilih layanan, dokter, tanggal, dan jam. Anda langsung mendapat nomor antrian dan kode pendaftaran.'), I('Apakah janji harus dikonfirmasi?', 'Ya. Petugas mengonfirmasi janji Anda; statusnya terlihat di portal dan halaman Antrian.'), I('Bagaimana melihat hasil dan resep?', 'Masuk ke portal pasien. Hasil muncul setelah dokter menyelesaikan pemeriksaan.'), I('Bagaimana membatalkan janji?', 'Di portal pasien, pilih Batalkan pada janji yang masih menunggu atau terkonfirmasi.'), I('Apakah data saya aman?', 'Data kesehatan hanya ditampilkan kepada pemilik akses dan tidak pernah tampil di halaman publik.')] }),
    sec('cta', 'Belum terjawab?', { background: 'soft', content: '<p>Kirim pertanyaan atau keluhan Anda, kami akan menindaklanjuti.</p>', buttons: [B('Kirim pertanyaan', '#/pengaduan')] })] },
  kontak: { title: 'Kontak dan Lokasi', subtitle: 'Hubungi atau kunjungi kami.', badge: 'Kontak', published: true, sections: [sec('contact', ''), sec('text', 'Petunjuk kunjungan', { background: 'soft', content: '<p>Bawa kartu identitas dan kartu berobat bila ada. Datang 15 menit sebelum jam janji.</p>' })] }
};
const url = u => V.safeUrl(u);
const cleanItem = i => ({ title: V.cut(i.title, 150), description: V.cut(i.description, 800), icon: V.cut(i.icon, 8), image: url(i.image), url: url(i.url), badge: V.cut(i.badge, 40) });
const cleanSection = s => {
  if (!s || !TYPES.includes(s.type)) throw V.E(400, 'Jenis section tidak dikenal');
  const o = { id: V.cut(s.id, 20) || rid(), type: s.type, title: V.cut(s.title, 150), background: ['plain', 'soft', 'accent'].includes(s.background) ? s.background : 'plain' };
  if (s.content !== undefined) o.content = V.sanitizeHtml(V.cut(s.content, 8000));
  if (Array.isArray(s.items)) o.items = s.items.slice(0, 24).map(cleanItem);
  if (Array.isArray(s.buttons)) o.buttons = s.buttons.slice(0, 4).map(b => ({ label: V.cut(b.label, 40), url: url(b.url) })).filter(b => b.label && b.url);
  if (Array.isArray(s.badges)) o.badges = s.badges.slice(0, 6).map(x => V.cut(x, 40)).filter(Boolean);
  if (s.image !== undefined) o.image = url(s.image);
  if (s.caption !== undefined) o.caption = V.cut(s.caption, 200);
  if (s.imagePosition !== undefined) o.imagePosition = s.imagePosition === 'left' ? 'left' : 'right';
  if (s.limit !== undefined) o.limit = Math.min(24, Math.max(1, parseInt(s.limit) || 4));
  if (s.filter !== undefined) o.filter = ['all', 'artikel', 'pengumuman'].includes(s.filter) ? s.filter : 'all';
  if (s.showBoard !== undefined) o.showBoard = !!s.showBoard;
  return o;
};
const normalizePage = p => {
  if (!p || typeof p !== 'object') throw V.E(400, 'Format halaman tidak valid'); const secs = Array.isArray(p.sections) ? p.sections : []; if (secs.length > 40) throw V.E(400, 'Maksimal 40 section per halaman');
  return { title: V.str(p.title, 120, 1), subtitle: V.cut(p.subtitle, 250), badge: V.cut(p.badge, 40), published: p.published !== false, sections: secs.map(cleanSection) };
};
const merge = (d, s) => { const o = {}; for (const k in d) o[k] = s && s[k] !== undefined ? (d[k] && typeof d[k] == 'object' && !Array.isArray(d[k]) ? { ...d[k], ...s[k] } : s[k]) : d[k]; return o };
const normalizeSettings = s => {
  s = merge(DEFAULT_SETTINGS, s); const i = s.identity, c = s.contact;
  return {
    identity: { name: V.cut(i.name, 80) || DEFAULT_SETTINGS.identity.name, tagline: V.cut(i.tagline, 160), logo: url(i.logo) || 'assets/logo.jpg', whatsapp: V.cut(String(i.whatsapp || '').replace(/\D/g, ''), 20), accent: /^#[0-9a-f]{6}$/i.test(i.accent) ? i.accent : '#F08A00' },
    contact: { address: V.cut(c.address, 300), phone: V.cut(c.phone, 40), email: V.cut(c.email, 120), hours: V.cut(c.hours, 160) },
    nav: (Array.isArray(s.nav) ? s.nav : []).slice(0, 12).map(n => ({ label: V.cut(n.label, 30), url: url(n.url), visible: n.visible !== false })).filter(n => n.label && n.url),
    footer: { about: V.cut(s.footer.about, 400), links: (Array.isArray(s.footer.links) ? s.footer.links : []).slice(0, 10).map(l => ({ label: V.cut(l.label, 30), url: url(l.url) })).filter(l => l.label && l.url), copyright: V.cut(s.footer.copyright, 120) }
  };
};
const parse = j => { try { return JSON.parse(j) } catch { return null } };
exports.TYPES = TYPES; exports.DEFAULT_PAGES = DEFAULT_PAGES; exports.normalizePage = normalizePage; exports.normalizeSettings = normalizeSettings;
exports.getSettings = () => { const r = q1("SELECT v FROM site_settings WHERE k='main'"); return normalizeSettings(r ? parse(r.v) : null) };
exports.getPages = () => { const out = JSON.parse(JSON.stringify(DEFAULT_PAGES)); const custom = []; for (const r of qa('SELECT slug,data,custom FROM site_pages')) { const d = parse(r.data); if (d) out[r.slug] = d; if (r.custom) custom.push(r.slug) } return { pages: out, custom } };
exports.publicConfig = () => { const { pages } = exports.getPages(), pub = {}; for (const k in pages) if (pages[k].published !== false) pub[k] = pages[k]; return { settings: exports.getSettings(), pages: pub } };
exports.adminConfig = () => { const { pages, custom } = exports.getPages(); return { settings: exports.getSettings(), pages, builtin: Object.keys(DEFAULT_PAGES), custom } };
const save = (slug, page, custom, u) => run('INSERT INTO site_pages(slug,data,custom,updated_by,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET data=excluded.data,updated_by=excluded.updated_by,updated_at=excluded.updated_at', slug, JSON.stringify(page), custom, u.id, now());
exports.savePage = (u, slug, body) => { const { pages, custom } = exports.getPages(); if (!pages[slug]) throw V.E(404, 'Halaman tidak ditemukan'); save(slug, normalizePage(body), custom.includes(slug) ? 1 : 0, u); au(u, 'site.page.saved', slug) };
exports.createPage = (u, b) => {
  const slug = String(b.slug || '').toLowerCase().trim(); if (!/^[a-z0-9-]{2,40}$/.test(slug)) throw V.E(400, 'Alamat halaman: huruf kecil, angka, tanda minus (2-40 karakter)');
  if (exports.getPages().pages[slug]) throw V.E(409, 'Alamat halaman sudah dipakai');
  save(slug, normalizePage({ title: V.str(b.title, 120, 1), subtitle: '', published: false, sections: [{ type: 'text', title: 'Judul section', content: '<p>Tulis isi halaman di sini.</p>' }] }), 1, u); au(u, 'site.page.created', slug); return { slug };
};
exports.deletePage = (u, slug) => { const r = q1('SELECT custom FROM site_pages WHERE slug=?', slug); if (!r || !r.custom) throw V.E(400, 'Hanya halaman buatan sendiri yang bisa dihapus'); run('DELETE FROM site_pages WHERE slug=?', slug); au(u, 'site.page.deleted', slug) };
exports.resetPage = (u, slug) => { if (!DEFAULT_PAGES[slug]) throw V.E(400, 'Hanya halaman bawaan yang bisa dikembalikan'); run('DELETE FROM site_pages WHERE slug=?', slug); au(u, 'site.page.reset', slug) };
exports.saveSettings = (u, body) => { const s = normalizeSettings(body); run("INSERT INTO site_settings(k,v,updated_by,updated_at) VALUES('main',?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,updated_by=excluded.updated_by,updated_at=excluded.updated_at", JSON.stringify(s), u.id, now()); au(u, 'site.settings.saved'); return s };
