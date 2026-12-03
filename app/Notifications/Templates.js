// Templat pesan notifikasi dalam aplikasi. Pesan tidak memuat diagnosis atau data klinis.
module.exports = {
  appointmentConfirmed: a => ['Janji dikonfirmasi', `Janji ${a.dt} ${a.jm}, nomor antrean ${a.q}, kode GS${1000 + a.id}.`],
  checkedIn: a => ['Check-in berhasil', `Nomor antrean Anda ${a.q}. Mohon menunggu dipanggil.`],
  called: q => ['Giliran Anda', `Nomor ${q} dipanggil, silakan menuju ruang periksa.`],
  examDone: hasRx => ['Pemeriksaan selesai', hasRx ? 'Resep Anda sedang disiapkan farmasi.' : 'Silakan menuju kasir untuk pembayaran.'],
  rxReady: () => ['Obat siap diambil', 'Obat Anda sudah disiapkan. Lanjutkan ke kasir untuk pembayaran.'],
  rxRejected: why => ['Resep ditolak farmasi', why],
  paid: (n, st) => ['Pembayaran diterima', `Tagihan ${n} berstatus ${st}.`],
  complaintNew: (id, prio) => ['Pengaduan baru', `${id} (${prio})`],
  complaintUpdated: (id, st) => ['Pengaduan diperbarui', `Tiket ${id}: ${st}.`],
  breakglass: (who, v, why) => ['Akses darurat rekam medis', `${who} membuka kunjungan #${v}: ${why}`]
};
