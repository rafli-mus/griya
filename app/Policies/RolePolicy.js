// Aturan pembuatan pengguna staf: Admin tidak boleh membuat/ubah Admin atau Super Admin.
const { E } = require('../Algorithms/Security/ValidationAlgorithm');
const PRIV = ['admin', 'superadmin'];
exports.canCreateRole = (actor, role) => { if (actor.role === 'admin' && PRIV.includes(role)) throw E(403, 'Hanya Super Admin yang boleh membuat admin') };
exports.canTouchUser = (actor, target) => { if (actor.role === 'admin' && PRIV.includes(target.role)) throw E(403, 'Akses ditolak') };
