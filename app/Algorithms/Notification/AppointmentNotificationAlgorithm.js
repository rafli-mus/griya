// Algoritma notifikasi janji: susun pesan dari templat -> simpan ke notes milik pasien (jika punya akun).
const { run, q1, now } = require('../../Models/Database');
const T = require('../../Notifications/Templates');
const push = (uid, [t, b]) => { if (uid) run('INSERT INTO notes(uid,t,b,at) VALUES(?,?,?,?)', uid, t, b, now()) };
const patientUser = pid => (q1('SELECT uid FROM patients WHERE id=?', pid) || {}).uid;
exports.push = push; exports.patientUser = patientUser;
exports.confirmed = a => push(patientUser(a.pid), T.appointmentConfirmed(a));
exports.checkedIn = a => push(patientUser(a.pid), T.checkedIn(a));
