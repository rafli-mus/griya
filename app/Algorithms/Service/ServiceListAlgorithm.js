// Algoritma daftar layanan: ambil layanan (publik hanya yang aktif).
const { qa } = require('../../Models/Database');
exports.list = () => qa('SELECT id,name n,k,price t,descr d,active FROM services');
exports.all = () => qa('SELECT * FROM services');
