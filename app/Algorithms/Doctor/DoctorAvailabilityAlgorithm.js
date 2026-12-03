// Algoritma ketersediaan dokter: dokter aktif + hari praktik harus cocok dengan tanggal; jam harus ada di daftar slot.
const { DRs } = require('../../Models/Queries');
exports.find = id => DRs().find(x => x.id === id && x.active);
exports.practisesOn = (d, dt) => d.days.includes(new Date(dt + 'T00:00').getDay());
exports.hasSlot = (d, jm) => d.j.includes(jm);
