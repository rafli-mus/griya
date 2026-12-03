// Algoritma konflik janji: satu pasien hanya boleh punya satu janji aktif per dokter per hari.
const { q1 } = require('../../Models/Database');
exports.hasDuplicate = (pid, dr, dt) => !!q1("SELECT id FROM appts WHERE pid=? AND dr=? AND dt=? AND st NOT IN ('CANCELLED','NO_SHOW')", pid, dr, dt);
