// Algoritma pendaftaran data pasien: simpan identitas -> beri nomor RM -> kembalikan {id,no_rm}.
// Dipakai registrasi akun pasien dan pendaftaran pasien walk-in oleh petugas.
const { run, now } = require('../../Models/Database');
const { assign } = require('./MedicalRecordNumberAlgorithm');
exports.createPatient = d => {
  const id = run('INSERT INTO patients(uid,name,birth_date,sex,phone,address,allergies,consent_at) VALUES(?,?,?,?,?,?,?,?)', d.uid || null, d.name, d.birth_date || '', d.sex || '', d.phone || '', d.address || '', d.allergies || '', now()).lastInsertRowid;
  return { id, no_rm: assign(id) };
};
