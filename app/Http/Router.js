// Pendaftaran rute + pengiriman (dispatch): cocokkan metode + pola -> otorisasi peran -> jalankan handler.
const { authorizeRoute } = require('../Algorithms/Auth/AuthorizationAlgorithm');
const { E } = require('../Algorithms/Security/ValidationAlgorithm');
const routes = [];
const R = (m, p, roles, f) => routes.push({ m, re: new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), roles, f });
const dispatch = ctx => {
  for (const r of routes) { if (r.m !== ctx.req.method) continue; const m = r.re.exec(ctx.path); if (!m) continue; authorizeRoute(ctx.u, r.roles); return r.f({ ...ctx, p: m.groups || {} }) }
  throw E(404, 'Tidak ditemukan');
};
module.exports = { R, dispatch, ANY: '*' };
