// Pabrik data uji: buat akun pasien + data pasien dengan nilai acak yang unik.
const { run } = require('../../app/Models/Database');
const { hash } = require('../../app/Algorithms/Security/AuthenticationAlgorithm');
const { createPatient } = require('../../app/Algorithms/Patient/RegisterPatientAlgorithm');
let n = 0;
exports.make = (o = {}) => { n++; const name = o.name || 'Pasien Uji ' + n, uid = run("INSERT INTO users(email,pw,role,name) VALUES(?,?,'pasien',?)", o.email || `uji${n}-${Date.now()}@x.com`, hash(o.pass || 'rahasia123'), name).lastInsertRowid; return { uid, ...createPatient({ uid, name, phone: o.phone || '081200000000', allergies: o.allergies || '' }) } };
