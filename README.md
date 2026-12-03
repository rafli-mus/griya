# SIGRIYA – Sistem Informasi Klinik Griya Sehat (v2)

Website profil + sistem klinik berbasis **Node.js + SQLite** (tanpa `npm install`), dengan:
- folder **Algorithms** sesuai rancangan Anda (satu berkas = satu algoritma, langkahnya ditulis di komentar atas berkas),
- **Editor Halaman Publik** untuk admin (susun section, menu, footer, logo, warna) seperti pada SISPENA,
- desain baru (mobile-first, sidebar portal, mode gelap, pratinjau langsung).

## Menjalankan
Butuh **Node.js 22.13+**.

    node server.js          # buka http://localhost:3000
    node tests/run.js       # uji unit + fitur (otomatis memakai database sementara)

Database dibuat otomatis di `storage/griya.db` beserta data contoh. Hapus berkas itu untuk mengulang dari awal.

## Akun contoh (WAJIB diganti sebelum online)
| Peran | Email | Password |
|---|---|---|
| Super Admin | superadmin@griyasehat.id | super123 |
| Admin | admin@griyasehat.id | admin123 |
| Dokter | dokter1@griyasehat.id … dokter4@griyasehat.id | dokter123 |
| Staff/Perawat | perawat@griyasehat.id | staff123 |
| Pendaftaran | pendaftaran@griyasehat.id | daftar123 |
| Farmasi | farmasi@griyasehat.id | farmasi123 |
| Kasir | kasir@griyasehat.id | kasir123 |
| Pasien | budi@example.com | pasien123 |

## Mengubah struktur situs publik (Admin > Situs Publik)
1. **Halaman dan section** – pilih halaman (Beranda, Profil, Layanan, Dokter, Artikel, FAQ, Kontak, atau halaman baru). Tambah section dari 16 jenis:
   hero, akses cepat, statistik, langkah, teks, HTML, kartu, gambar+teks, gambar, ajakan (CTA), FAQ, dan blok data otomatis (layanan, dokter, artikel, papan antrean, kontak).
   Setiap section bisa diurutkan (↑↓), digandakan, dihapus, dan diberi latar (putih/lembut/aksen). Pratinjau di sisi kanan berubah saat Anda mengetik; tombol **Simpan dan tayangkan** langsung memperbarui situs publik.
2. **Halaman baru** – buat alamat (mis. `promo`), isi section, centang *Terbitkan*; tampil di `#/p/promo` dan bisa dimasukkan ke menu.
3. **Menu dan footer** – ubah nama, tautan, urutan, tampil/sembunyi menu; kelola tautan footer.
4. **Identitas dan kontak** – nama, slogan, **logo (unggah)**, warna aksen, alamat, jam, telepon, email, WhatsApp (memunculkan tombol chat).
Halaman bawaan dapat **dikembalikan ke isi awal**; halaman buatan sendiri dapat dihapus. HTML dibersihkan di server dan di browser; URL berbahaya dibuang; unggahan diperiksa dari byte awal (PNG/JPG/WEBP, maks 1,5 MB).

## Struktur proyek (mengikuti rancangan Anda)
    app/
      Algorithms/  Auth Patient Doctor Service Appointment Queue Medical Prescription Pharmacy
                   Billing Complaint Notification Report Security System   (60 algoritma sesuai rancangan, lihat docs/ALGORITMA.md)
      Http/        Kernel.js, Router.js, Middleware/   (pengganti Controllers: routes/api.js memanggil algoritma)
      Models/      Database.js (koneksi), Queries.js (kueri bersama)
      Services/    StateService, SiteContentService (CMS), UserService, ArticleService, UploadService, BreakGlassService
      Policies/    VisitPolicy, RolePolicy
      Notifications/ Templates.js
    database/      migrations/001_init.js, seeders/ (DemoSeeder, reference), factories/
    routes/        api.js, web.js, console.js (penjadwal: tandai tidak hadir, eskalasi pengaduan, backup harian)
    resources/     views, css, js (penanda untuk port Laravel/Vite; UI Node disajikan dari public/)
    storage/       griya.db, uploads/, backups/
    tests/         Unit/, Feature/, run.js
    public/        index.html, css/, js/ (site.js = mesin halaman + editor, app.js = aplikasi), assets/
    docs/          Blueprint PDF + ALGORITMA.md

## Peran dan hak akses (ditegakkan di server)
Pasien hanya datanya sendiri · Dokter hanya pasiennya · Pendaftaran, Farmasi, Kasir, Admin **tidak** menerima isi rekam medis · Admin tidak bisa membuat/ubah admin lain · hanya Super Admin: ubah role, akses darurat (break-glass, dicatat + admin diberi notifikasi), backup.

## Keamanan
scrypt + sesi cookie HttpOnly/SameSite · RBAC per rute · validasi input · pembatas login · slot unik di database · transaksi untuk antrean/stok/pembayaran · audit log (paginasi) · CSP + header keamanan · HTML/URL konten dibersihkan · unggahan diverifikasi.

## Pengujian
`node tests/run.js` → 11 uji unit + 111 uji fitur (HTTP). Uji tampilan (jsdom, 93 pengecekan: semua halaman, 8 peran, alur klinik lewat klik, editor halaman):
`mkdir /tmp/jt && cd /tmp/jt && npm i jsdom`, jalankan server pada port 3112, lalu
`JSDOM_PATH=/tmp/jt/node_modules/jsdom TEST_URL=http://localhost:3112 node tests/Feature/ui_flow.cjs`.

## Sebelum online
1. Ganti semua password contoh; hapus akun yang tidak dipakai.
2. Pasang di belakang HTTPS; jalankan `COOKIE_SECURE=1 PORT=3000 node server.js` lewat pm2/systemd.
3. Salin `storage/backups/*` dan `storage/uploads/` ke tempat aman di luar server secara berkala.
4. Isi kontak, legalitas, foto asli, tarif, dan jadwal lewat dashboard. Tinjau kebijakan privasi dan ketentuan rekam medis dengan pihak berwenang.

## Belum ada
Pembayaran online, notifikasi WhatsApp/email (kini di dalam aplikasi), lupa password lewat email, 2FA, integrasi SATUSEHAT/BPJS, multi-cabang, galeri foto. Folder Algorithms ditulis dalam JavaScript; skema dan algoritmanya dapat dipindah ke PHP/Laravel (nama berkas dan langkah sudah sejajar).
