// Algoritma otorisasi (RBAC):
// 1. Setiap rute menyebut daftar peran yang boleh. 2. Tanpa login -> 401, peran tidak termasuk -> 403.
// 3. Akses data per objek (milik sendiri / pasien yang ditugaskan) diperiksa oleh Policies/.
const { E } = require('./ValidationAlgorithm');
const ROLES = ['pasien', 'dokter', 'staff', 'pendaftaran', 'farmasi', 'kasir', 'admin', 'superadmin'];
const PERMS = { // ringkasan matriks hak akses (acuan blueprint bab 4)
  pasien: ['appointment.own', 'record.own', 'invoice.own', 'complaint.create'], dokter: ['visit.assigned', 'record.write', 'prescription.create'],
  staff: ['vitals.write'], pendaftaran: ['patient.create', 'appointment.manage', 'checkin'], farmasi: ['prescription.verify', 'dispense', 'stock.manage'],
  kasir: ['payment.receive'], admin: ['master.manage', 'cms.manage', 'complaint.manage', 'report.view', 'user.manage.staff'],
  superadmin: ['*', 'user.manage.all', 'breakglass', 'backup'] };
const can = (u, perm) => !!u && (PERMS[u.role] || []).some(p => p === '*' || p === perm);
const need = (u, ...r) => { if (!u) throw E(401, 'Silakan login dulu'); if (!r.includes(u.role)) throw E(403, 'Akses ditolak') };
module.exports = { ROLES, PERMS, can, need };
