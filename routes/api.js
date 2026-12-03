// Tabel rute API: setiap rute memanggil algoritma yang sesuai. Peran yang boleh ditulis di argumen ketiga (null = publik).
const { R, ANY } = require('../app/Http/Router');
const { qa } = require('../app/Models/Database');
const { DRs } = require('../app/Models/Queries');
const Cookie = require('../app/Http/Middleware/SessionCookie');
const V = require('../app/Algorithms/Security/ValidationAlgorithm');
const { ROLES } = require('../app/Algorithms/Security/AuthorizationAlgorithm');
const { au } = require('../app/Algorithms/Security/AuditLogAlgorithm');
const Login = require('../app/Algorithms/Auth/LoginAlgorithm'), Logout = require('../app/Algorithms/Auth/LogoutAlgorithm'), Register = require('../app/Algorithms/Auth/RegisterAlgorithm');
const Patient = require('../app/Algorithms/Patient/RegisterPatientAlgorithm'), UpdatePatient = require('../app/Algorithms/Patient/UpdatePatientAlgorithm');
const Schedule = require('../app/Algorithms/Doctor/DoctorScheduleAlgorithm'), Svc = require('../app/Algorithms/Service/ServiceDetailAlgorithm'), SvcList = require('../app/Algorithms/Service/ServiceListAlgorithm');
const Appt = require('../app/Algorithms/Appointment/CreateAppointmentAlgorithm'), Status = require('../app/Algorithms/Appointment/CancelAppointmentAlgorithm');
const CheckIn = require('../app/Algorithms/Queue/CheckInAlgorithm'), Call = require('../app/Algorithms/Queue/CallQueueAlgorithm'), Skip = require('../app/Algorithms/Queue/SkipQueueAlgorithm'), QueueStatus = require('../app/Algorithms/Queue/GenerateQueueAlgorithm');
const Encounter = require('../app/Algorithms/Medical/CreateEncounterAlgorithm'), Record = require('../app/Algorithms/Medical/MedicalRecordAlgorithm'), Diagnosis = require('../app/Algorithms/Medical/DiagnosisAlgorithm');
const Rx = require('../app/Algorithms/Prescription/CreatePrescriptionAlgorithm'), RxVerify = require('../app/Algorithms/Prescription/VerifyPrescriptionAlgorithm'), RxDispense = require('../app/Algorithms/Prescription/DispensePrescriptionAlgorithm');
const Medicine = require('../app/Algorithms/Pharmacy/MedicineAlgorithm'), StockIn = require('../app/Algorithms/Pharmacy/StockInAlgorithm');
const Pay = require('../app/Algorithms/Billing/PaymentAlgorithm'), Receipt = require('../app/Algorithms/Billing/ReceiptAlgorithm');
const Complaint = require('../app/Algorithms/Complaint/CreateComplaintAlgorithm'), Assign = require('../app/Algorithms/Complaint/AssignComplaintAlgorithm'), Process = require('../app/Algorithms/Complaint/ProcessComplaintAlgorithm'), Close = require('../app/Algorithms/Complaint/CloseComplaintAlgorithm');
const Search = require('../app/Algorithms/System/SearchAlgorithm'), Page = require('../app/Algorithms/System/PaginationAlgorithm'), Backup = require('../app/Algorithms/System/BackupAlgorithm');
const Rep = { visit: require('../app/Algorithms/Report/VisitReportAlgorithm'), appt: require('../app/Algorithms/Report/AppointmentReportAlgorithm'), pay: require('../app/Algorithms/Report/PaymentReportAlgorithm'), pharm: require('../app/Algorithms/Report/PharmacyReportAlgorithm'), pat: require('../app/Algorithms/Report/PatientReportAlgorithm') };
const State = require('../app/Services/StateService'), Users = require('../app/Services/UserService'), Articles = require('../app/Services/ArticleService'), BreakGlass = require('../app/Services/BreakGlassService'), Site = require('../app/Services/SiteContentService'), Upload = require('../app/Services/UploadService');
const ADM = ['admin', 'superadmin'], OK = { ok: 1 };
// --- publik & akun
R('GET', '/config', null, () => ({ SV: SvcList.list(), DR: DRs().filter(d => d.active).map(d => ({ id: d.id, n: d.name, sv: d.sv, days: d.days, j: d.j })), ICD: Diagnosis.list(), PROC: qa('SELECT * FROM procs'), ROLES, site: Site.publicConfig() }));
R('GET', '/state', null, ({ u }) => State.build(u));
R('POST', '/register', null, ({ b, res }) => { Cookie.set(res, Register.register(b), 604800); return OK });
R('POST', '/login', null, ({ b, req, res }) => { Cookie.set(res, Login.login({ email: b.email, pass: b.pass, ip: req.socket.remoteAddress }), 604800); return OK });
R('POST', '/logout', null, ({ req, res, u }) => { Logout.logout(req, u); Cookie.set(res, '', 0); return OK });
R('GET', '/search', null, ({ u, url }) => Search.search(url.searchParams.get('q'), u));
R('GET', '/queue/:id', null, ({ p }) => QueueStatus.status(p.id));
R('GET', '/ticket/:id', null, ({ p }) => Complaint.lookup(p.id));
R('POST', '/complaints', null, ({ u, b }) => Complaint.create(u, b));
R('POST', '/notifications/read', [ANY], ({ u }) => { require('../app/Models/Database').run('UPDATE notes SET rd=1 WHERE uid=?', u.id); return OK });
// --- janji, pasien, antrean
R('POST', '/appointments', ['pasien', 'pendaftaran'], ({ u, b }) => Appt.create(u, b));
R('PATCH', '/appointments/:id', ['pasien', 'pendaftaran', ...ADM], ({ u, b, p }) => { Status.changeStatus(u, +p.id, b.st); return OK });
R('POST', '/appointments/:id/checkin', ['pendaftaran', 'admin'], ({ u, p }) => { CheckIn.checkIn(u, +p.id); return OK });
R('POST', '/patients', ['pendaftaran', 'admin'], ({ u, b }) => { const r = Patient.createPatient({ name: V.str(b.name, 60, 2), birth_date: V.str(b.birth_date, 10), sex: ['L', 'P'].includes(b.sex) ? b.sex : '', phone: V.phone(b.phone || '', 0), address: V.str(b.address, 200), allergies: V.str(b.allergies, 200) }); au(u, 'patient.created', r.id); return r });
R('PATCH', '/patients/:id', ['pendaftaran', 'admin', 'dokter'], ({ u, b, p }) => { UpdatePatient.updateAllergies(u, +p.id, b.allergies); return OK });
// --- kunjungan & klinis
R('POST', '/visits/:id/vitals', ['staff'], ({ u, b, p }) => Encounter.vitals(u, +p.id, b));
R('POST', '/visits/:id/call', ['dokter', 'pendaftaran'], ({ u, p }) => { Call.call(u, +p.id); return OK });
R('POST', '/visits/:id/skip', ['dokter', 'pendaftaran'], ({ u, p }) => { Skip.skip(u, +p.id); return OK });
R('POST', '/visits/:id/start', ['dokter'], ({ u, p }) => { Encounter.start(u, +p.id); return OK });
R('PUT', '/visits/:id/record', ['dokter'], ({ u, b, p }) => { Record.save(u, +p.id, b); return OK });
R('POST', '/visits/:id/prescription', ['dokter'], ({ u, b, p }) => { Rx.submit(u, +p.id, b); return OK });
R('POST', '/visits/:id/finish', ['dokter'], ({ u, p }) => { Record.finish(u, +p.id); return OK });
// --- farmasi & kasir
R('PATCH', '/prescriptions/:id', ['farmasi'], ({ u, b, p }) => { RxVerify.act(u, +p.id, b); return OK });
R('POST', '/prescriptions/:id/dispense', ['farmasi'], ({ u, p }) => { RxDispense.dispense(u, +p.id); return OK });
R('POST', '/drugs', ['admin', 'superadmin', 'farmasi'], ({ u, b }) => Medicine.add(u, b));
R('POST', '/drugs/:id/batches', ['farmasi', ...ADM], ({ u, b, p }) => { StockIn.receive(u, +p.id, b); return OK });
R('POST', '/invoices/:id/pay', ['kasir'], ({ u, b, p }) => Pay.pay(u, +p.id, b));
R('GET', '/invoices/:id/receipt', ['kasir', ...ADM], ({ p }) => Receipt.build(+p.id));
// --- admin: master data, konten, pengguna, laporan, audit
R('PATCH', '/complaints/:id', ADM, ({ u, b, p }) => { if (b.assignee !== undefined) Assign.assign(u, p.id, b.assignee); if (b.st === 'Selesai') Close.close(u, p.id, b.note); else if (b.st === 'Diproses') Process.process(u, p.id, b.note); else if (b.st) Process.setStatus(u, p.id, b.st, b.note); return OK });
R('PATCH', '/services/:id', ADM, ({ u, b, p }) => { Svc.update(u, +p.id, b); return OK });
R('PATCH', '/doctors/:id', ADM, ({ u, b, p }) => { Schedule.update(u, +p.id, b); return OK });
R('POST', '/articles', ADM, ({ u, b }) => Articles.create(u, b));
R('PATCH', '/articles/:id', ADM, ({ u, b, p }) => { Articles.setStatus(u, +p.id, b.st); return OK });
R('POST', '/users', ADM, ({ u, b }) => Users.create(u, b));
R('PATCH', '/users/:id', ADM, ({ u, b, p }) => { Users.update(u, +p.id, b); return OK });
R('GET', '/reports', ADM, ({ u, url }) => { const f = url.searchParams.get('from') || '0000-00-00', t = url.searchParams.get('to') || '9999-12-31'; au(u, 'report.viewed'); return { ...Rep.visit.run(f, t), ...Rep.appt.run(f, t), ...Rep.pay.run(f, t), ...Rep.pharm.run(), ...Rep.pat.run() } });
R('GET', '/audit', ADM, ({ url }) => Page.paginate('SELECT a.*,u.name un FROM audit a LEFT JOIN users u ON u.id=a.uid', [], { page: url.searchParams.get('page'), per: 25, order: 'ORDER BY a.id DESC' }));
R('POST', '/breakglass', ['superadmin'], ({ u, b }) => BreakGlass.open(u, b));
R('GET', '/backups', ['superadmin'], () => Backup.list());
R('POST', '/backups', ['superadmin'], ({ u }) => { const r = Backup.run(); au(u, 'backup.created', r.name); return r });
// --- CMS situs publik
R('GET', '/site/admin', ADM, () => Site.adminConfig());
R('PUT', '/site/pages/:slug', ADM, ({ u, b, p }) => { Site.savePage(u, p.slug, b); return OK });
R('POST', '/site/pages', ADM, ({ u, b }) => Site.createPage(u, b));
R('DELETE', '/site/pages/:slug', ADM, ({ u, p }) => { Site.deletePage(u, p.slug); return OK });
R('POST', '/site/pages/:slug/reset', ADM, ({ u, p }) => { Site.resetPage(u, p.slug); return OK });
R('PUT', '/site/settings', ADM, ({ u, b }) => Site.saveSettings(u, b));
R('POST', '/uploads', ADM, ({ u, b }) => Upload.saveImage(u, b));
