// Algoritma validasi janji:
// 1. Layanan dan dokter aktif dan saling cocok.  2. Online: tanggal dalam 5 hari ke depan + jam ada di slot dokter.
// 3. Walk-in (petugas): tanggal = hari ini, tanpa jam.  4. Dokter harus praktik pada hari itu.  5. Nomor HP valid.
const { q1, today } = require('../../Models/Database');
const V = require('../Security/ValidationAlgorithm');
const { find, practisesOn, hasSlot } = require('../Doctor/DoctorAvailabilityAlgorithm');
exports.validate = (u, b) => {
  const s = q1('SELECT * FROM services WHERE id=? AND active=1', b.sv), d = find(b.dr);
  if (!s || !d || d.sv !== s.id) throw V.E(400, 'Layanan atau dokter tidak valid');
  const walk = u.role === 'pendaftaran'; let pid, dt, jm, hp;
  if (walk) { pid = V.int(b.pid, 1, 1e9); const p = q1('SELECT phone FROM patients WHERE id=?', pid); if (!p) throw V.E(404, 'Pasien tidak ditemukan'); dt = today(); jm = 'Walk-in'; hp = p.phone || '' }
  else { pid = q1('SELECT id FROM patients WHERE uid=?', u.id).id; dt = b.dt; jm = b.jm; if (![0, 1, 2, 3, 4].map(today).includes(dt) || !hasSlot(d, jm)) throw V.E(400, 'Pilihan jadwal tidak valid'); hp = V.phone(b.hp) }
  if (!practisesOn(d, dt)) throw V.E(400, 'Dokter tidak praktik pada hari itu');
  if (hp && !/^[0-9+ -]+$/.test(hp)) throw V.E(400, 'Nomor HP tidak valid');
  return { s, d, pid, dt, jm, hp, walk };
};
