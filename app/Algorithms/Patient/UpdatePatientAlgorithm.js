// Algoritma ubah data pasien: saat ini alergi (penting untuk keselamatan resep). Cek pasien ada -> simpan -> audit.
const { q1, run } = require('../../Models/Database');
const { E, str } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.updateAllergies = (u, id, text) => { if (!q1('SELECT id FROM patients WHERE id=?', id)) throw E(404, 'Pasien tidak ditemukan'); run('UPDATE patients SET allergies=? WHERE id=?', str(text, 200), id); au(u, 'patient.allergies', id) };
