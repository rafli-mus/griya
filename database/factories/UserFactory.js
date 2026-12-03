// Pabrik data uji: buat pengguna staf dengan peran tertentu.
const { run } = require('../../app/Models/Database');
const { hash } = require('../../app/Algorithms/Security/AuthenticationAlgorithm');
let n = 0;
exports.make = (role, o = {}) => { n++; return run('INSERT INTO users(email,pw,role,name,doc) VALUES(?,?,?,?,?)', o.email || `${role}${n}-${Date.now()}@x.com`, hash(o.pass || 'rahasia123'), role, o.name || role + ' ' + n, o.doc || null).lastInsertRowid };
