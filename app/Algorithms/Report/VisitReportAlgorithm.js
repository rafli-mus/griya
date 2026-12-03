// Algoritma laporan kunjungan: jumlah per layanan, 10 diagnosis terbanyak (tanpa identitas), rata-rata menit tunggu.
const { qa, q1 } = require('../../Models/Database');
exports.run = (f, t) => ({
  bySvc: qa('SELECT s.name n,COUNT(*) c FROM visits v JOIN appts a ON a.id=v.appt JOIN services s ON s.id=a.sv WHERE a.dt BETWEEN ? AND ? GROUP BY s.id', f, t),
  dx: qa("SELECT dx_code||' '||dx_name n,COUNT(*) c FROM records r JOIN visits v ON v.id=r.visit JOIN appts a ON a.id=v.appt WHERE a.dt BETWEEN ? AND ? GROUP BY dx_code ORDER BY c DESC LIMIT 10", f, t),
  wait: q1('SELECT ROUND(AVG((v.start-v.checkin)/60000.0),1) m FROM visits v JOIN appts a ON a.id=v.appt WHERE v.start IS NOT NULL AND a.dt BETWEEN ? AND ?', f, t).m });
