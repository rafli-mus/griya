// Algoritma lewati antrean: pasien yang dipanggil tapi belum hadir dipindah ke belakang (skips+1, called=0).
// Urutan tampil = (skips, nomor antrean), sehingga pasien yang dilewati tetap dilayani setelah yang lain.
const { run } = require('../../Models/Database');
const { E } = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
const V = require('../../Policies/VisitPolicy');
exports.skip = (u, id) => { const v = V.load(id); V.mustBeAssigned(u, v); if (!['WAITING', 'TRIAGED'].includes(v.st)) throw E(409, 'Hanya pasien yang menunggu yang bisa dilewati'); run('UPDATE visits SET skips=skips+1,called=0 WHERE id=?', v.id); au(u, 'queue.skipped', v.id) };
