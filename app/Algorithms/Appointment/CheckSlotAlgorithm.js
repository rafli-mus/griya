// Algoritma cek slot: slot terisi bila ada janji tidak dibatalkan pada dokter+tanggal+jam yang sama.
// Perlindungan kedua: indeks UNIQUE di database menolak duplikat saat dua orang menyimpan bersamaan.
const { q1 } = require('../../Models/Database');
exports.isTaken = (dr, dt, jm) => !!q1("SELECT id FROM appts WHERE dr=? AND dt=? AND jm=? AND st!='CANCELLED'", dr, dt, jm);
