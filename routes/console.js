// Penjadwal tugas berkala (setara scheduler): tandai tidak hadir, bersihkan sesi, eskalasi pengaduan telat, backup harian.
const { qa, run, now } = require('../app/Models/Database');
const { markPastNoShows } = require('../app/Algorithms/Appointment/CancelAppointmentAlgorithm');
const { push } = require('../app/Algorithms/Notification/AppointmentNotificationAlgorithm');
const Backup = require('../app/Algorithms/System/BackupAlgorithm');
const jobs = {
  markNoShows: () => markPastNoShows(),
  cleanSessions: () => run('DELETE FROM sessions WHERE exp<?', now()),
  escalateComplaints: () => qa("SELECT id FROM complaints WHERE st!='Selesai' AND due<? AND esc=0", now()).forEach(c => { run('UPDATE complaints SET esc=1 WHERE id=?', c.id); qa("SELECT id FROM users WHERE role IN ('admin','superadmin')").forEach(a => push(a.id, ['Pengaduan melewati batas waktu', 'TKT-' + (1000 + c.id) + ' belum selesai dan melewati SLA.'])) }),
  dailyBackup: () => { const h = new Date().getHours(); if (h === 1 && !Backup.list().some(b => b.name.startsWith('griya-' + new Date().toISOString().slice(0, 4)) && Date.now() - require('fs').statSync(require('path').join(require('../app/Models/Database').STORAGE, 'backups', b.name)).mtimeMs < 20 * 36e5)) Backup.run() }
};
exports.jobs = jobs;
exports.start = () => { const safe = f => () => { try { f() } catch (e) { console.error('job gagal:', e.message) } };
  setInterval(safe(jobs.markNoShows), 15 * 6e4).unref(); setInterval(safe(jobs.cleanSessions), 36e5).unref(); setInterval(safe(jobs.escalateComplaints), 36e5).unref(); setInterval(safe(jobs.dailyBackup), 36e5).unref(); safe(jobs.markNoShows)(); };
