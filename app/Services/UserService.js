// Pengelolaan pengguna staf: buat, ubah role (khusus Super Admin), reset password, aktif/nonaktif (sesi dicabut saat nonaktif).
const { q1, run } = require('../Models/Database');
const V = require('../Algorithms/Security/ValidationAlgorithm');
const A = require('../Algorithms/Security/AuthenticationAlgorithm');
const { ROLES } = require('../Algorithms/Security/AuthorizationAlgorithm');
const { au } = require('../Algorithms/Security/AuditLogAlgorithm');
const P = require('../Policies/RolePolicy');
exports.create = (u, b) => {
  const role = b.role; if (!ROLES.includes(role) || role === 'pasien') throw V.E(400, 'Role tidak valid'); P.canCreateRole(u, role);
  const doc = role === 'dokter' ? V.int(b.doc, 1, 1e6) : null; if (role === 'dokter' && !q1('SELECT id FROM doctors WHERE id=?', doc)) throw V.E(400, 'Dokter tidak ada');
  try { const id = run('INSERT INTO users(email,pw,role,name,doc) VALUES(?,?,?,?,?)', V.email(b.email), A.hash(V.str(b.pass, 100, 8)), role, V.str(b.name, 60, 2), doc).lastInsertRowid; au(u, 'user.created', id, role); return { id } }
  catch (e) { if (/UNIQUE/.test(e.message)) throw V.E(409, 'Email sudah dipakai'); throw e }
};
exports.update = (u, id, b) => {
  const t = q1('SELECT * FROM users WHERE id=?', id); if (!t) throw V.E(404, 'Pengguna tidak ditemukan'); P.canTouchUser(u, t);
  if (t.id === u.id && b.active !== undefined && !b.active) throw V.E(400, 'Tidak bisa menonaktifkan akun sendiri');
  if (b.role !== undefined) { if (u.role !== 'superadmin') throw V.E(403, 'Hanya Super Admin yang boleh mengubah role'); if (!ROLES.includes(b.role)) throw V.E(400, 'Role tidak valid'); run('UPDATE users SET role=? WHERE id=?', b.role, t.id); au(u, 'user.role', t.id, b.role) }
  if (b.pass) run('UPDATE users SET pw=? WHERE id=?', A.hash(V.str(b.pass, 100, 8)), t.id);
  if (b.active !== undefined) { run('UPDATE users SET active=? WHERE id=?', b.active ? 1 : 0, t.id); if (!b.active) run('DELETE FROM sessions WHERE uid=?', t.id) }
  au(u, 'user.updated', t.id);
};
