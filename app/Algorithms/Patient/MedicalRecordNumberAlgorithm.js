// Algoritma nomor rekam medis: "RM-" + id pasien dengan nol di depan (5 digit). Unik karena mengikuti id.
const { run } = require('../../Models/Database');
const format = id => 'RM-' + String(id).padStart(5, '0');
exports.format = format;
exports.assign = id => { run('UPDATE patients SET no_rm=? WHERE id=?', format(id), id); return format(id) };
