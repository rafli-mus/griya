// Algoritma ketersediaan layanan: dokter aktif untuk layanan tertentu yang praktik pada tanggal tertentu.
const { DRs } = require('../../Models/Queries');
const { practisesOn } = require('../Doctor/DoctorAvailabilityAlgorithm');
exports.doctorsFor = (svId, dt) => DRs().filter(d => d.active && d.sv === svId && (!dt || practisesOn(d, dt)));
