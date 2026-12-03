// Algoritma diagnosis: hanya kode dari daftar ICD-10 master yang diterima (mencegah teks bebas yang tidak terstandar).
const { ICD } = require('../../../database/seeders/reference');
const { E } = require('../Security/ValidationAlgorithm');
exports.list = () => ICD;
exports.find = code => { const x = ICD.find(i => i[0] === code); if (!x) throw E(400, 'Pilih diagnosis dari daftar ICD-10'); return x };
