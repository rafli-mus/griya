// Algoritma mulai pemeriksaan (encounter): dokter harus yang ditugaskan, kunjungan WAITING/TRIAGED
// -> status IN_EXAM + catat waktu mulai -> audit "record.opened" (membuka rekam medis selalu tercatat).
const { run, now } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
exports.start = (u, id) => { const v = V.load(id); V.mustBeAssigned(u, v); if (!['WAITING', 'TRIAGED'].includes(v.st)) throw E(409, 'Kunjungan tidak bisa dimulai'); run("UPDATE visits SET st='IN_EXAM',called=1,start=? WHERE id=?", now(), v.id); au(u, 'record.opened', v.id) };
// Algoritma tanda vital (triase perawat): kunjungan WAITING/TRIAGED -> tiap nilai dicek rentang wajar (minimal satu terisi)
// -> tandai KRITIS bila SpO2<90, sistolik>=180, atau suhu>=39,5 -> simpan, status TRIAGED -> audit.
const { q1: _q1, run: _run, tx: _tx, now: _now } = require('../../Models/Database');
const { num } = require('../Security/ValidationAlgorithm');
exports.vitals = (u, id, b) => {
  const v = V.load(id); if (!['WAITING', 'TRIAGED'].includes(v.st)) throw E(409, 'Kunjungan tidak dalam tahap tanda vital');
  const d = [num(b.sys, 50, 260), num(b.dia, 30, 160), num(b.pulse, 30, 220), num(b.temp, 30, 45), num(b.spo2, 50, 100), num(b.weight, 1, 300), num(b.height, 30, 250)];
  if (d.slice(0, 5).every(x => x == null)) throw E(400, 'Isi minimal satu tanda vital');
  const crit = (d[4] != null && d[4] < 90) || (d[0] != null && d[0] >= 180) || (d[3] != null && d[3] >= 39.5) ? 1 : 0;
  _tx(() => { _run('DELETE FROM vitals WHERE visit=?', v.id); _run('INSERT INTO vitals(visit,sys,dia,pulse,temp,spo2,weight,height,crit,by_,at) VALUES(?,?,?,?,?,?,?,?,?,?,?)', v.id, ...d, crit, u.id, _now()); _run("UPDATE visits SET st='TRIAGED' WHERE id=?", v.id) });
  au(u, 'vitals.saved', v.id, crit ? 'KRITIS' : ''); return { ok: 1, crit };
};
