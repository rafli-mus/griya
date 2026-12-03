// Kueri bersama (lapisan model) yang dipakai banyak algoritma.
const { q1, qa, today } = require('./Database');
const DRs = () => qa('SELECT * FROM doctors').map(d => ({ ...d, days: JSON.parse(d.days), j: JSON.parse(d.slots) }));
const drugList = () => qa("SELECT d.*,COALESCE((SELECT SUM(qty) FROM batches b WHERE b.drug=d.id AND b.expiry>=?),0) stock FROM drugs d ORDER BY d.name", today());
const apptRows = (w, a) => qa(`SELECT a.id,a.pid,a.dr,a.sv,a.dt,a.jm,a.st,a.src,a.q,a.hp,p.name pt,p.no_rm FROM appts a JOIN patients p ON p.id=a.pid WHERE ${w} ORDER BY a.dt DESC,a.jm LIMIT 200`, ...a);
function visitRows(where, args, o) {
  const rows = qa(`SELECT v.id,v.appt,v.pid,v.dr,v.st,v.called,v.skips,v.checkin,v.start,a.dt,a.jm,a.q,a.sv,p.name pt,p.no_rm,p.allergies,p.birth_date,p.sex FROM visits v JOIN appts a ON a.id=v.appt JOIN patients p ON p.id=v.pid WHERE ${where} ORDER BY v.id DESC LIMIT 120`, ...args);
  rows.forEach(v => {
    v.vit = q1('SELECT * FROM vitals WHERE visit=?', v.id) || null;
    if (o.clin) { v.rec = q1('SELECT * FROM records WHERE visit=?', v.id) || null; v.procs = qa('SELECT vp.proc,vp.qty,vp.price,p.name FROM visit_procs vp JOIN procs p ON p.id=vp.proc WHERE vp.visit=?', v.id) }
    if (o.rx) { const r = q1('SELECT * FROM rx WHERE visit=?', v.id); if (r) r.items = qa('SELECT i.*,d.name dn,d.unit FROM rx_items i JOIN drugs d ON d.id=i.drug WHERE i.rx=?', r.id); v.rx = r || null }
    if (o.inv) { const i = q1('SELECT * FROM invoices WHERE visit=?', v.id); if (i) { i.items = qa('SELECT * FROM inv_items WHERE inv=?', i.id); i.pays = qa('SELECT * FROM payments WHERE inv=?', i.id) } v.inv = i || null }
  });
  return rows;
}
module.exports = { DRs, drugList, apptRows, visitRows };
