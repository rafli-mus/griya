# Indeks Algoritma SIGRIYA

Dibuat otomatis dari komentar di awal tiap berkas `app/Algorithms/*`. Satu berkas = satu algoritma; langkahnya ditulis sebagai komentar di bagian atas berkas.


## Appointment

### `Appointment/CancelAppointmentAlgorithm.js`
Algoritma ubah status janji (konfirmasi / batal / tidak hadir): pasien hanya boleh membatalkan janji miliknya; konfirmasi hanya dari PENDING; tidak hadir hanya dari CONFIRMED; batal hanya dari PENDING/CONFIRMED. Setiap perubahan diaudit; konfirmasi memberi notifikasi.

### `Appointment/CheckSlotAlgorithm.js`
Algoritma cek slot: slot terisi bila ada janji tidak dibatalkan pada dokter+tanggal+jam yang sama. Perlindungan kedua: indeks UNIQUE di database menolak duplikat saat dua orang menyimpan bersamaan.

### `Appointment/ConflictAppointmentAlgorithm.js`
Algoritma konflik janji: satu pasien hanya boleh punya satu janji aktif per dokter per hari.

### `Appointment/CreateAppointmentAlgorithm.js`
Algoritma membuat janji: validasi -> cek duplikat pasien -> (transaksi) terbitkan nomor antrean + simpan -> tabrakan UNIQUE = 409 -> audit.  Online = PENDING (butuh konfirmasi), walk-in = langsung CONFIRMED.

### `Appointment/ValidateAppointmentAlgorithm.js`
Algoritma validasi janji: 1. Layanan dan dokter aktif dan saling cocok.  2. Online: tanggal dalam 5 hari ke depan + jam ada di slot dokter. 3. Walk-in (petugas): tanggal = hari ini, tanpa jam.  4. Dokter harus praktik pada hari itu.  5. Nomor HP valid.


## Auth

### `Auth/AuthorizationAlgorithm.js`
Gerbang otorisasi di sisi Auth: dipanggil Router sebelum handler rute berjalan.

### `Auth/LoginAlgorithm.js`
Algoritma login: normalkan email -> cek kunci percobaan -> cari pengguna aktif -> verifikasi password -> gagal: catat percobaan + audit; berhasil: hapus catatan gagal, buat sesi, audit login.ok.

### `Auth/LogoutAlgorithm.js`
Algoritma logout: hapus sesi dari database (token tidak bisa dipakai lagi) lalu catat audit.

### `Auth/RegisterAlgorithm.js`
Algoritma registrasi pasien: validasi -> wajib persetujuan privasi -> (transaksi) buat user + data pasien + no. RM -> mulai sesi.


## Billing

### `Billing/CalculateBillingAlgorithm.js`
Algoritma hitung tagihan: subtotal = jumlah (qty x harga) semua item; total = subtotal (diskon belum dipakai di MVP). Harga disalin ke item saat tagihan dibuat, jadi perubahan tarif tidak mengubah tagihan lama.

### `Billing/GenerateInvoiceAlgorithm.js`
Algoritma buat tagihan: tagihan DRAFT -> nomor INV-YYYYMM-0001 -> item konsultasi (harga layanan) + item tindakan -> hitung total. Item obat ditambahkan nanti saat farmasi menyerahkan obat.

### `Billing/PaymentAlgorithm.js`
Algoritma pembayaran (transaksi): tagihan harus UNPAID/PARTIAL -> metode sah -> jumlah <= sisa -> catat pembayaran -> paid += jumlah; lunas => PAID, kunjungan + janji COMPLETED. Mendukung cicilan.

### `Billing/ReceiptAlgorithm.js`
Algoritma kuitansi: susun data cetak (identitas pasien, item, total, rincian pembayaran) dari satu tagihan.


## Complaint

### `Complaint/AssignComplaintAlgorithm.js`
Algoritma tugaskan pengaduan: pilih petugas penanggung jawab (nama staf admin) -> simpan + catat di riwayat tindak lanjut.

### `Complaint/CloseComplaintAlgorithm.js`
Algoritma tutup pengaduan: set status "Selesai" lewat jalur yang sama dengan proses (riwayat + audit + notifikasi).

### `Complaint/CreateComplaintAlgorithm.js`
Algoritma buat pengaduan: validasi -> prioritas "urgent" bila kategori Tenaga kesehatan atau teks mengandung kata mendesak -> tenggat SLA (urgent 4 jam, normal 48 jam) -> simpan + log pertama -> beri tahu semua admin. Nomor tiket TKT-(1000+id).

### `Complaint/ProcessComplaintAlgorithm.js`
Algoritma proses pengaduan: ubah status (Diterima/Diproses/Selesai) + catatan -> riwayat tindak lanjut -> audit -> pelapor (bila punya akun) diberi notifikasi.


## Doctor

### `Doctor/DoctorAvailabilityAlgorithm.js`
Algoritma ketersediaan dokter: dokter aktif + hari praktik harus cocok dengan tanggal; jam harus ada di daftar slot.

### `Doctor/DoctorPatientAlgorithm.js`
Algoritma pasien dokter: hanya janji dan kunjungan milik dokter tersebut (kemarin dan seterusnya) + daftar obat untuk resep.

### `Doctor/DoctorScheduleAlgorithm.js`
Algoritma jadwal dokter (admin): validasi format jam HH:MM -> simpan jam + hari praktik + status aktif -> audit.


## Medical

### `Medical/CreateEncounterAlgorithm.js`
Algoritma mulai pemeriksaan (encounter): dokter harus yang ditugaskan, kunjungan WAITING/TRIAGED -> status IN_EXAM + catat waktu mulai -> audit "record.opened" (membuka rekam medis selalu tercatat).

### `Medical/DiagnosisAlgorithm.js`
Algoritma diagnosis: hanya kode dari daftar ICD-10 master yang diterima (mencegah teks bebas yang tidak terstandar).

### `Medical/MedicalRecordAlgorithm.js`
Algoritma rekam medis (SOAP): save   : kunjungan harus IN_EXAM -> catatan belum terkunci -> diagnosis ICD valid -> (transaksi) simpan SOAP + tindakan. finish : rekam medis harus ada -> (transaksi) kunci + tanda tangan, buat tagihan, pindah tahap (ada resep -> farmasi, tanpa resep -> kasir dan tagihan langsung UNPAID) -> notifikasi.

### `Medical/TreatmentAlgorithm.js`
Algoritma tindakan: ganti daftar tindakan kunjungan (maks. 10), harga tindakan disalin saat itu juga.


## Notification

### `Notification/AppointmentNotificationAlgorithm.js`
Algoritma notifikasi janji: susun pesan dari templat -> simpan ke notes milik pasien (jika punya akun).

### `Notification/PaymentNotificationAlgorithm.js`
Algoritma notifikasi pembayaran: kabari pasien status tagihan setelah kasir mencatat pembayaran.

### `Notification/PrescriptionNotificationAlgorithm.js`
Algoritma notifikasi resep: pemeriksaan selesai, obat siap, atau resep ditolak (ke dokter).

### `Notification/QueueNotificationAlgorithm.js`
Algoritma notifikasi antrean: saat pasien dipanggil, kirim pesan "giliran Anda".


## Patient

### `Patient/MedicalRecordNumberAlgorithm.js`
Algoritma nomor rekam medis: "RM-" + id pasien dengan nol di depan (5 digit). Unik karena mengikuti id.

### `Patient/PatientHistoryAlgorithm.js`
Algoritma riwayat pasien: ambil semua kunjungan milik satu pasien lengkap dengan rekam medis, resep, dan tagihan.

### `Patient/RegisterPatientAlgorithm.js`
Algoritma pendaftaran data pasien: simpan identitas -> beri nomor RM -> kembalikan {id,no_rm}. Dipakai registrasi akun pasien dan pendaftaran pasien walk-in oleh petugas.

### `Patient/UpdatePatientAlgorithm.js`
Algoritma ubah data pasien: saat ini alergi (penting untuk keselamatan resep). Cek pasien ada -> simpan -> audit.


## Pharmacy

### `Pharmacy/LowStockAlgorithm.js`
Algoritma stok menipis & kedaluwarsa: obat dengan stok layak pakai < minimum; batch yang kedaluwarsa dalam N hari.

### `Pharmacy/MedicineAlgorithm.js`
Algoritma data obat: daftar obat dengan stok layak pakai (batch belum kedaluwarsa); tambah obat baru dengan kode unik.

### `Pharmacy/StockInAlgorithm.js`
Algoritma stok masuk: obat harus ada -> kedaluwarsa format YYYY-MM-DD -> (transaksi) buat batch + mutasi IN -> audit.

### `Pharmacy/StockOutAlgorithm.js`
Algoritma stok keluar FEFO (First Expired, First Out): ambil batch yang belum kedaluwarsa, urut kedaluwarsa terdekat, kurangi qty per batch, catat mutasi OUT. Kurang stok -> 409 (transaksi pemanggil dibatalkan seluruhnya).


## Prescription

### `Prescription/CreatePrescriptionAlgorithm.js`
Algoritma buat resep: kunjungan IN_EXAM -> resep belum diproses farmasi -> tiap obat valid/aktif -> cek alergi pasien terhadap nama obat -> bila cocok, BLOKIR (409) kecuali dokter mengisi alasan override -> (transaksi) ganti resep lama, simpan item -> audit.

### `Prescription/DispensePrescriptionAlgorithm.js`
Algoritma penyerahan obat (transaksi): resep harus VERIFIED -> tiap item: potong stok FEFO, catat batch yang dipakai, tambah item obat ke tagihan -> hitung ulang -> tagihan UNPAID, resep DISPENSED, kunjungan WAIT_PAYMENT -> notifikasi.

### `Prescription/VerifyPrescriptionAlgorithm.js`
Algoritma verifikasi resep (apoteker): resep harus SUBMITTED -> "verify" => VERIFIED; "reject" => REJECTED dengan alasan wajib + dokter diberi notifikasi. Setelah diproses, resep tidak bisa diubah apoteker lagi.


## Queue

### `Queue/CallQueueAlgorithm.js`
Algoritma panggil antrean: kunjungan harus menunggu (WAITING/TRIAGED) -> tandai dipanggil -> notifikasi ke pasien.

### `Queue/CheckInAlgorithm.js`
Algoritma check-in: janji harus CONFIRMED dan tanggalnya hari ini -> (transaksi) status CHECKED_IN + buat kunjungan berstatus WAITING -> audit -> notifikasi nomor antrean ke pasien.

### `Queue/CompleteQueueAlgorithm.js`
Algoritma selesai antrean: pindahkan kunjungan ke tahap berikut dan catat waktu selesai pemeriksaan.

### `Queue/GenerateQueueAlgorithm.js`
Algoritma nomor antrean: jumlah janji dokter pada tanggal itu + 1, diberi awalan layanan (U/G/A/L), format "U-01". Dijalankan di dalam transaksi supaya dua pendaftar bersamaan tidak mendapat nomor sama.

### `Queue/SkipQueueAlgorithm.js`
Algoritma lewati antrean: pasien yang dipanggil tapi belum hadir dipindah ke belakang (skips+1, called=0). Urutan tampil = (skips, nomor antrean), sehingga pasien yang dilewati tetap dilayani setelah yang lain.


## Report

### `Report/AppointmentReportAlgorithm.js`
Algoritma laporan janji: sebaran status janji (selesai, batal, tidak hadir, dst.) pada rentang tanggal.

### `Report/PatientReportAlgorithm.js`
Algoritma laporan pasien: jumlah pasien terdaftar dan sebaran pengaduan per status (tanpa identitas pasien).

### `Report/PaymentReportAlgorithm.js`
Algoritma laporan pembayaran: total penerimaan per metode pada rentang tanggal.

### `Report/PharmacyReportAlgorithm.js`
Algoritma laporan farmasi: obat stok menipis dan batch yang segera/ sudah kedaluwarsa.

### `Report/VisitReportAlgorithm.js`
Algoritma laporan kunjungan: jumlah per layanan, 10 diagnosis terbanyak (tanpa identitas), rata-rata menit tunggu.


## Security

### `Security/AuditLogAlgorithm.js`
Algoritma audit log: setiap aksi penting menambah satu baris (siapa, peran, peristiwa, objek, detail, IP, waktu). Tabel bersifat hanya-tambah: tidak ada fungsi ubah/hapus di aplikasi.

### `Security/AuthenticationAlgorithm.js`
Algoritma autentikasi: 1. Password di-hash scrypt + salt acak; dibandingkan dengan timingSafeEqual. 2. Sesi = token acak 256 bit di tabel sessions (7 hari), dikirim lewat cookie HttpOnly. 3. Pembatasan: 5 kali gagal per (IP+email) -> kunci 10 menit.

### `Security/AuthorizationAlgorithm.js`
Algoritma otorisasi (RBAC): 1. Setiap rute menyebut daftar peran yang boleh. 2. Tanpa login -> 401, peran tidak termasuk -> 403. 3. Akses data per objek (milik sendiri / pasien yang ditugaskan) diperiksa oleh Policies/.

### `Security/ValidationAlgorithm.js`
Algoritma validasi input (server-side): 1. Teks dipangkas lalu dicek panjang min/maks.  2. Angka harus bilangan bulat dalam rentang. 3. Nilai desimal klinis dicek rentang wajar.   4. HTML dari editor dibersihkan dari script/handler berbahaya. Gagal -> HttpError (status 400) yang dikirim apa adanya ke pengguna.


## Service

### `Service/ServiceAvailabilityAlgorithm.js`
Algoritma ketersediaan layanan: dokter aktif untuk layanan tertentu yang praktik pada tanggal tertentu.

### `Service/ServiceDetailAlgorithm.js`
Algoritma detail/ubah layanan (admin): cek ada -> harga 0..100 juta -> simpan harga + status -> audit.

### `Service/ServiceListAlgorithm.js`
Algoritma daftar layanan: ambil layanan (publik hanya yang aktif).


## System

### `System/BackupAlgorithm.js`
Algoritma backup: VACUUM INTO membuat salinan database yang konsisten (aman saat sedang dipakai) -> simpan di storage/backups dengan cap waktu -> simpan 14 salinan terbaru, hapus yang lebih lama.

### `System/DashboardAlgorithm.js`
Algoritma dashboard admin: hitung angka ringkas hari ini (janji, perlu konfirmasi, pengaduan terbuka/telat SLA, stok menipis).

### `System/PaginationAlgorithm.js`
Algoritma paginasi: hitung total baris, batasi halaman 1..N dan ukuran 1..100, ambil potongan LIMIT/OFFSET.

### `System/SearchAlgorithm.js`
Algoritma pencarian: kata kunci 2-60 huruf (karakter wildcard dibuang) -> cari layanan, dokter, artikel terbit. Data pasien hanya dicari untuk petugas yang memang berhak (pendaftaran, dokter, staff).
