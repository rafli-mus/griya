// Algoritma registrasi pasien: validasi -> wajib persetujuan privasi -> (transaksi) buat user + data pasien + no. RM -> mulai sesi.
const { run, tx } = require('../../Models/Database');
const V = require('../Security/ValidationAlgorithm');
const A = require('../Security/AuthenticationAlgorithm');
const { createPatient } = require('../Patient/RegisterPatientAlgorithm');
exports.register = b => {
  const name = V.str(b.name, 60, 2), email = V.email(b.email), pw = V.str(b.pass, 100, 8), phone = V.phone(b.phone);
  if (!b.consent) throw V.E(400, 'Persetujuan kebijakan privasi wajib');
  try { const uid = tx(() => { const u = run("INSERT INTO users(email,pw,role,name) VALUES(?,?,'pasien',?)", email, A.hash(pw), name).lastInsertRowid; createPatient({ uid: u, name, phone }); return u }); return A.startSession(uid) }
  catch (e) { if (/UNIQUE/.test(e.message)) throw V.E(409, 'Email sudah terdaftar'); throw e }
};
