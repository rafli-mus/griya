// Algoritma membuat janji: validasi -> cek duplikat pasien -> (transaksi) terbitkan nomor antrean + simpan
// -> tabrakan UNIQUE = 409 -> audit.  Online = PENDING (butuh konfirmasi), walk-in = langsung CONFIRMED.
const { run, tx, now } = require('../../Models/Database');
const { apptRows } = require('../../Models/Queries');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const { validate } = require('./ValidateAppointmentAlgorithm');
const { hasDuplicate } = require('./ConflictAppointmentAlgorithm');
const { nextNumber } = require('../Queue/GenerateQueueAlgorithm');
exports.create = (u, b) => {
  const v = validate(u, b);
  if (hasDuplicate(v.pid, v.d.id, v.dt)) throw E(409, 'Pasien sudah punya janji dengan dokter ini pada hari itu');
  try {
    const id = tx(() => run('INSERT INTO appts(pid,dr,sv,dt,jm,st,src,q,hp,created) VALUES(?,?,?,?,?,?,?,?,?,?)', v.pid, v.d.id, v.s.id, v.dt, v.jm, v.walk ? 'CONFIRMED' : 'PENDING', v.walk ? 'walkin' : 'online', nextNumber(v.d.id, v.dt, v.s.k), v.hp, now()).lastInsertRowid);
    au(u, 'appointment.created', id); return apptRows('a.id=?', [id])[0];
  } catch (e) { if (/UNIQUE/.test(e.message)) throw E(409, 'Jam itu baru saja terisi, pilih jam lain'); throw e }
};
