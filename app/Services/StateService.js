// Menyusun "state" per peran: setiap peran hanya menerima data yang menjadi haknya (pembatasan data di server).
const { q1, qa, today, now } = require('../Models/Database');
const { visitRows, apptRows, drugList, DRs } = require('../Models/Queries');
const { forPatient } = require('../Algorithms/Patient/PatientHistoryAlgorithm');
const { stateFor } = require('../Algorithms/Doctor/DoctorPatientAlgorithm');
const { stats } = require('../Algorithms/System/DashboardAlgorithm');
const { ticket } = require('../Algorithms/Complaint/CreateComplaintAlgorithm');
const S = require('./SiteContentService');
exports.build = u => {
  const o = { today: today(), role: u ? u.role : null, me: u ? u.name : '', doc: u ? u.doc : null,
    slots: qa("SELECT dr,dt,jm,st,q FROM appts WHERE dt>=? AND st!='CANCELLED'", today()),
    stats: q1("SELECT COUNT(*) total,COALESCE(SUM(st='COMPLETED'),0) done FROM appts"),
    arts: qa("SELECT id,title,body,type,at FROM articles WHERE st='terbit' ORDER BY id DESC LIMIT 24"),
    board: qa("SELECT v.dr,a.q,v.st,v.called,v.skips FROM visits v JOIN appts a ON a.id=v.appt WHERE a.dt=? AND v.st IN ('WAITING','TRIAGED','IN_EXAM')", today()),
    notes: u ? qa('SELECT id,t,b,rd,at FROM notes WHERE uid=? ORDER BY id DESC LIMIT 30', u.id) : [] };
  if (!u) return o; const r = u.role;
  if (r === 'pasien') { const p = q1('SELECT * FROM patients WHERE uid=?', u.id); o.pat = p; o.a = apptRows('a.pid=?', [p.id]); o.v = forPatient(p.id);
    o.c = qa('SELECT id,k,i,st,created,assignee FROM complaints WHERE uid=? ORDER BY id DESC', u.id).map(c => ({ ...c, id: ticket(c.id), logs: qa('SELECT act,at FROM clogs WHERE cid=? ORDER BY id', c.id) })) }
  if (r === 'dokter') Object.assign(o, stateFor(u));
  if (r === 'staff') o.v = visitRows("a.dt=? AND v.st IN ('WAITING','TRIAGED')", [today()], {});
  if (r === 'pendaftaran') { o.a = apptRows('a.dt>=?', [today(-1)]); o.v = visitRows('a.dt=?', [today()], {}); o.pts = qa('SELECT id,no_rm,name,phone,birth_date,allergies FROM patients ORDER BY id DESC LIMIT 150') }
  if (r === 'farmasi') { o.rx = qa('SELECT r.id,r.visit,r.st,r.created,p.name pt,p.allergies,p.no_rm,dd.name dr FROM rx r JOIN visits v ON v.id=r.visit JOIN patients p ON p.id=v.pid JOIN doctors dd ON dd.id=r.dr ORDER BY r.id DESC LIMIT 100');
    o.rx.forEach(x => x.items = qa('SELECT i.*,d.name dn,d.unit FROM rx_items i JOIN drugs d ON d.id=i.drug WHERE i.rx=?', x.id)); o.drugs = drugList(); o.batches = qa('SELECT b.*,d.name dn FROM batches b JOIN drugs d ON d.id=b.drug WHERE b.qty>0 ORDER BY b.expiry') }
  if (r === 'kasir') { o.inv = qa("SELECT i.*,p.name pt,p.no_rm FROM invoices i JOIN patients p ON p.id=i.pid WHERE i.st!='DRAFT' ORDER BY i.id DESC LIMIT 100");
    o.inv.forEach(i => { i.items = qa('SELECT * FROM inv_items WHERE inv=?', i.id); i.pays = qa('SELECT * FROM payments WHERE inv=?', i.id) }); o.cash = qa('SELECT method,SUM(amount) s FROM payments WHERE d=? GROUP BY method', today()) }
  if (r === 'admin' || r === 'superadmin') { o.a = apptRows('a.dt>=?', [today(-7)]); o.dash = stats();
    o.c = qa('SELECT * FROM complaints ORDER BY id DESC LIMIT 100').map(c => ({ ...c, id: ticket(c.id), late: c.st !== 'Selesai' && now() > c.due, logs: qa('SELECT actor,act,at FROM clogs WHERE cid=? ORDER BY id', c.id) }));
    o.svc = qa('SELECT * FROM services'); o.drs = DRs(); o.drugs = drugList(); o.allArts = qa('SELECT id,title,type,st,at FROM articles ORDER BY id DESC LIMIT 50');
    o.users = qa('SELECT id,email,role,name,doc,active FROM users ORDER BY id').filter(x => r === 'superadmin' || !['admin', 'superadmin'].includes(x.role)); o.admins = qa("SELECT name FROM users WHERE role IN ('admin','superadmin') AND active=1") }
  return o;
};
