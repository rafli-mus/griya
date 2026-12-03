// Algoritma dashboard admin: hitung angka ringkas hari ini (janji, perlu konfirmasi, pengaduan terbuka/telat SLA, stok menipis).
const { q1, today, now } = require('../../Models/Database');
const { low } = require('../Pharmacy/LowStockAlgorithm');
exports.stats = () => ({
  today: q1('SELECT COUNT(*) c FROM appts WHERE dt=?', today()).c, pending: q1("SELECT COUNT(*) c FROM appts WHERE st='PENDING'").c,
  complaintsOpen: q1("SELECT COUNT(*) c FROM complaints WHERE st!='Selesai'").c, complaintsLate: q1("SELECT COUNT(*) c FROM complaints WHERE st!='Selesai' AND due<?", now()).c, lowStock: low().length });
