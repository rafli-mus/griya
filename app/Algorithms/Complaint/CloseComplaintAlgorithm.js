// Algoritma tutup pengaduan: set status "Selesai" lewat jalur yang sama dengan proses (riwayat + audit + notifikasi).
const { setStatus } = require('./ProcessComplaintAlgorithm');
exports.close = (u, t, note) => setStatus(u, t, 'Selesai', note);
