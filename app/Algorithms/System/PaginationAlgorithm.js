// Algoritma paginasi: hitung total baris, batasi halaman 1..N dan ukuran 1..100, ambil potongan LIMIT/OFFSET.
const { q1, qa } = require('../../Models/Database');
exports.paginate = (sql, args = [], { page = 1, per = 25, order = '' } = {}) => {
  page = Math.max(1, Math.floor(+page) || 1); per = Math.min(100, Math.max(1, Math.floor(+per) || 25));
  const total = q1(`SELECT COUNT(*) c FROM (${sql})`, ...args).c, pages = Math.max(1, Math.ceil(total / per)); if (page > pages) page = pages;
  return { rows: qa(`${sql} ${order} LIMIT ? OFFSET ?`, ...args, per, (page - 1) * per), total, page, pages, per };
};
