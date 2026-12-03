// Algoritma notifikasi antrean: saat pasien dipanggil, kirim pesan "giliran Anda".
const { push, patientUser } = require('./AppointmentNotificationAlgorithm');
const T = require('../../Notifications/Templates');
exports.called = (pid, q) => push(patientUser(pid), T.called(q));
