// Akses darurat rekam medis (Super Admin): alasan wajib >=10 karakter -> audit "breakglass.open" -> admin diberi notifikasi
// -> baru kemudian data ditampilkan.
const { q1, qa } = require('../Models/Database');
const V = require('../Algorithms/Security/ValidationAlgorithm');
const { au } = require('../Algorithms/Security/AuditLogAlgorithm');
const VP = require('../Policies/VisitPolicy');
const { push } = require('../Algorithms/Notification/AppointmentNotificationAlgorithm');
const T = require('../Notifications/Templates');
exports.open = (u, b) => {
  const reason = V.str(b.reason, 200, 10), v = VP.load(V.int(b.visit, 1, 1e9)); au(u, 'breakglass.open', v.id, reason);
  qa("SELECT id FROM users WHERE role='admin'").forEach(a => push(a.id, T.breakglass(u.name, v.id, reason)));
  return { rec: q1('SELECT * FROM records WHERE visit=?', v.id) || null, pt: q1('SELECT name,no_rm FROM patients WHERE id=?', v.pid) };
};
