// Algoritma selesai antrean: pindahkan kunjungan ke tahap berikut dan catat waktu selesai pemeriksaan.
const { run, now } = require('../../Models/Database');
exports.toNext = (visitId, hasRx) => run('UPDATE visits SET st=?,fin=? WHERE id=?', hasRx ? 'WAIT_PHARMACY' : 'WAIT_PAYMENT', now(), visitId);
exports.complete = (visitId, apptId) => { run("UPDATE visits SET st='COMPLETED' WHERE id=?", visitId); run("UPDATE appts SET st='COMPLETED' WHERE id=?", apptId) };
