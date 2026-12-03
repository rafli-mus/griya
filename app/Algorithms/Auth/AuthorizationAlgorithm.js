// Gerbang otorisasi di sisi Auth: dipanggil Router sebelum handler rute berjalan.
const { need, ROLES } = require('../Security/AuthorizationAlgorithm');
const ANY = '*';
const authorizeRoute = (u, roles) => { if (!roles) return; if (roles[0] === ANY) need(u, ...ROLES); else need(u, ...roles) };
module.exports = { authorizeRoute, ANY };
