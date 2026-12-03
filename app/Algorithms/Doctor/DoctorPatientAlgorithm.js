// Algoritma pasien dokter: hanya janji dan kunjungan milik dokter tersebut (kemarin dan seterusnya) + daftar obat untuk resep.
const { apptRows, visitRows, drugList } = require('../../Models/Queries');
const { today } = require('../../Models/Database');
exports.stateFor = u => ({ a: apptRows('a.dr=? AND a.dt>=?', [u.doc, today(-1)]), v: visitRows('v.dr=?', [u.doc], { clin: 1, rx: 1 }), drugs: drugList().filter(d => d.active) });
