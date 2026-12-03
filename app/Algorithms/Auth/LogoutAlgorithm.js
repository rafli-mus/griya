// Algoritma logout: hapus sesi dari database (token tidak bisa dipakai lagi) lalu catat audit.
const A = require('../Security/AuthenticationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.logout = (req, u) => { A.endSession(A.tokenOf(req)); if (u) au(u, 'logout') };
