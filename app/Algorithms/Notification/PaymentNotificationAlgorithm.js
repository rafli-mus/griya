// Algoritma notifikasi pembayaran: kabari pasien status tagihan setelah kasir mencatat pembayaran.
const { push, patientUser } = require('./AppointmentNotificationAlgorithm');
const T = require('../../Notifications/Templates');
exports.received = (pid, number, st) => push(patientUser(pid), T.paid(number, st));
