// Algoritma pencarian: kata kunci 2-60 huruf (karakter wildcard dibuang) -> cari layanan, dokter, artikel terbit.
// Data pasien hanya dicari untuk petugas yang memang berhak (pendaftaran, dokter, staff).
const { qa } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
exports.search = (q, u) => {
  q = String(q || '').trim(); if (q.length < 2 || q.length > 60) throw E(400, 'Kata kunci 2-60 karakter'); const l = '%' + q.replace(/[%_]/g, '') + '%';
  const out = { services: qa('SELECT id,name,descr FROM services WHERE active=1 AND (name LIKE ? OR descr LIKE ?) LIMIT 8', l, l), doctors: qa('SELECT id,name FROM doctors WHERE active=1 AND name LIKE ? LIMIT 8', l),
    articles: qa("SELECT id,title,type FROM articles WHERE st='terbit' AND (title LIKE ? OR body LIKE ?) LIMIT 8", l, l), patients: [] };
  if (u && ['pendaftaran', 'dokter', 'staff'].includes(u.role)) out.patients = qa('SELECT id,name,no_rm FROM patients WHERE name LIKE ? OR no_rm LIKE ? LIMIT 10', l, l);
  return out;
};
