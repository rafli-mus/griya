// Algoritma laporan farmasi: obat stok menipis dan batch yang segera/ sudah kedaluwarsa.
const { low, expiring } = require('../Pharmacy/LowStockAlgorithm');
exports.run = () => ({ low: low(), exp: expiring(90) });
