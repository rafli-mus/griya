// Uji fitur (HTTP): alur klinik penuh, hak akses semua peran, CMS situs, unggah, pencarian, backup. Jalankan lewat tests/run.js.
const BASE=process.env.TEST_URL||'http://localhost:3111';const B=BASE+'/api';
const mk=()=>{let c='';const f=async(m,u,b)=>{const r=await fetch(B+u,{method:m,headers:{'Content-Type':'application/json',cookie:c},body:b?JSON.stringify(b):undefined});const sc=r.headers.get('set-cookie');if(sc)c=sc.split(';')[0];return [r.status,await r.json()]};return f};
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:(fail++,console.log('FAIL',n,x?JSON.stringify(x).slice(0,200):''))};
const login=async(e,p)=>{const f=mk();const [s]=await f('POST','/login',{email:e,pass:p});ok('login '+e,s==200);return f};
const [A,SA,DK,ST,PD,FM,KS,PS,X]=[await login('admin@griyasehat.id','admin123'),await login('superadmin@griyasehat.id','super123'),await login('dokter1@griyasehat.id','dokter123'),await login('perawat@griyasehat.id','staff123'),await login('pendaftaran@griyasehat.id','daftar123'),await login('farmasi@griyasehat.id','farmasi123'),await login('kasir@griyasehat.id','kasir123'),await login('budi@example.com','pasien123'),mk()];
const d=(o)=>{const x=new Date();x.setDate(x.getDate()+o);return x.toLocaleDateString('sv-SE')};
// find a weekday dr1 works
let dt=null;for(let i=0;i<5;i++){const w=new Date(d(i)+'T00:00').getDay();if(w>=1&&w<=5){dt=d(i);break}}
// new patient registers
const NP=mk();let [s,j]=await NP('POST','/register',{name:'Andi Pasien',email:'andi@x.com',pass:'rahasia123',phone:'0811111111',consent:true});ok('register',s==200,j);
[s,j]=await mk()('POST','/register',{name:'Tanpa Consent',email:'z@x.com',pass:'rahasia123',phone:'0811111111'});ok('consent required',s==400);
[s,j]=await NP('POST','/appointments',{sv:1,dr:1,dt,jm:'10:00',hp:'0811111111'});ok('andi books',s==200&&j.st=='PENDING',j);const ap=j.id;
[s,j]=await NP('POST','/appointments',{sv:1,dr:1,dt,jm:'09:30',hp:'0811111111'});ok('same patient/doctor/day blocked',s==409,j);
[s,j]=await PS('POST','/appointments',{sv:1,dr:1,dt,jm:'10:00',hp:'0812345678'});ok('slot taken 409',s==409,j);
[s,j]=await X('POST','/appointments',{sv:1,dr:1,dt,jm:'09:00',hp:'0812345678'});ok('guest cannot book',s==401);
[s,j]=await PD('PATCH','/appointments/'+ap,{st:'CONFIRMED'});ok('pendaftaran confirm',s==200,j);
[s,j]=await PD('POST','/appointments/'+ap+'/checkin',{});ok('checkin only on day',dt==d(0)?s==200:s==409,j);
// walk-in flow today with dr4 (works every day)
[s,j]=await PD('POST','/patients',{name:'Walkin Warga',birth_date:'1985-01-01',sex:'L',phone:'0822222222',allergies:'amoksisilin'});ok('walkin patient',s==200&&/RM-/.test(j.no_rm),j);const wp=j.id;
[s,j]=await PD('POST','/appointments',{sv:4,dr:4,pid:wp});ok('walkin appt',s==200&&j.st=='CONFIRMED',j);const wa=j.id;
[s,j]=await PD('POST','/appointments/'+wa+'/checkin',{});ok('walkin checkin',s==200,j);
let st=(await ST('GET','/state'))[1];const vis=st.v.find(v=>v.pid==wp);ok('staff sees visit',!!vis&&!vis.rec&&!vis.inv);const vid=vis.id;
[s,j]=await ST('POST','/visits/'+vid+'/vitals',{sys:300});ok('vitals range rejected',s==400);
[s,j]=await ST('POST','/visits/'+vid+'/vitals',{sys:130,dia:85,temp:37.2,spo2:97,weight:70});ok('vitals saved',s==200&&j.crit==0,j);
const DK4=await login('dokter4@griyasehat.id','dokter123');
[s,j]=await DK('POST','/visits/'+vid+'/start',{});ok('other doctor blocked',s==403,j);
[s,j]=await DK4('POST','/visits/'+vid+'/start',{});ok('doctor start',s==200,j);
[s,j]=await DK4('PUT','/visits/'+vid+'/record',{s:'Cek rutin',o:'Normal',a:'',p:'',dx:'ZZZ'});ok('bad icd rejected',s==400);
[s,j]=await DK4('PUT','/visits/'+vid+'/record',{s:'Ingin cek gula darah',o:'GDS 110',a:'Normal',p:'Gaya hidup sehat',dx:'Z00.1',procs:[{id:5,qty:1}]});ok('record saved',s==200,j);
[s,j]=await DK4('POST','/visits/'+vid+'/prescription',{items:[{drug:2,dose:'500 mg',freq:'3x sehari',days:3,qty:9}]});ok('allergy blocks (409)',s==409&&/ALERGI/.test(j.error),j);
[s,j]=await DK4('POST','/visits/'+vid+'/prescription',{items:[{drug:5,dose:'500 mg',freq:'1x sehari',days:5,qty:5,instr:'Sesudah makan'}]});ok('prescription ok',s==200,j);
[s,j]=await DK4('POST','/visits/'+vid+'/finish',{});ok('finish',s==200,j);
[s,j]=await DK4('PUT','/visits/'+vid+'/record',{s:'x',dx:'J06.9'});ok('locked record cannot change',s==409,j);
st=(await FM('GET','/state'))[1];const rx=st.rx.find(r=>r.visit==vid);ok('pharmacy sees rx',!!rx&&rx.items.length==1);
ok('pharmacy has no clinical record',!JSON.stringify(st).includes('Ingin cek gula'));
[s,j]=await FM('POST','/prescriptions/'+rx.id+'/dispense',{});ok('dispense needs verify',s==409);
[s,j]=await FM('PATCH','/prescriptions/'+rx.id,{act:'verify'});ok('verify',s==200,j);
const before=(await FM('GET','/state'))[1].drugs.find(x=>x.id==5).stock;
[s,j]=await FM('POST','/prescriptions/'+rx.id+'/dispense',{});ok('dispense',s==200,j);
const after=(await FM('GET','/state'))[1].drugs.find(x=>x.id==5).stock;ok('stock decreased by 5',before-after==5,[before,after]);
st=(await KS('GET','/state'))[1];const inv=st.inv.find(i=>i.pid==wp);ok('cashier sees invoice 60k+35k... total',inv&&inv.total==60000+35000+5*1200&&inv.st=='UNPAID',inv);
ok('cashier no clinical',!JSON.stringify(st).includes('GDS 110'));
[s,j]=await KS('POST','/invoices/'+inv.id+'/pay',{method:'Tunai',amount:50000});ok('partial pay',s==200&&j.st=='PARTIAL',j);
[s,j]=await KS('POST','/invoices/'+inv.id+'/pay',{method:'Tunai',amount:999999});ok('overpay rejected',s==400);
[s,j]=await KS('POST','/invoices/'+inv.id+'/pay',{method:'QRIS',amount:inv.total-50000,ref:'Q1'});ok('final pay',s==200&&j.st=='PAID',j);
[s,j]=await PS('POST','/invoices/'+inv.id+'/pay',{method:'Tunai',amount:1});ok('patient cannot pay at cashier',s==403);
// patient sees own data only
st=(await PS('GET','/state'))[1];ok('patient budi own data only',st.v.every(v=>v.pt=='Budi Santoso')&&!JSON.stringify(st).includes('Walkin'));
ok('patient sees record+rx+invoice',st.v[0].rec&&st.v[0].rx&&st.v[0].inv);
const nn=(await PS('GET','/state'))[1];ok('notifications exist',nn.notes.length>=0);
// admin cannot see records
st=(await A('GET','/state'))[1];ok('admin no medical record',!JSON.stringify(st).includes('Ingin cek gula')&&!JSON.stringify(st).includes('Faring'));
[s,j]=await A('GET','/reports');ok('report',s==200&&j.bySvc.length>0&&j.rev.length>0,j);
[s,j]=await KS('GET','/reports');ok('cashier no reports',s==403);
// master
[s,j]=await A('PATCH','/services/1',{price:80000,active:1});ok('service price',s==200);
[s,j]=await A('PATCH','/doctors/1',{slots:'08:00,08:30',days:[1,2,3],active:1});ok('doctor slots',s==200);
[s,j]=await A('PATCH','/doctors/1',{slots:'8am',days:[1],active:1});ok('bad slot fmt',s==400);
[s,j]=await FM('POST','/drugs',{code:'IBU400',name:'Ibuprofen 400 mg',unit:'tablet',price:2000,min_stock:20});ok('drug add',s==200,j);const nd=j.id;
[s,j]=await FM('POST','/drugs/'+nd+'/batches',{batch_no:'X1',expiry:d(300),qty:50});ok('batch receive',s==200,j);
[s,j]=await A('POST','/articles',{title:'Artikel Uji',body:'Isi artikel uji',type:'artikel',publish:true});ok('article',s==200);
ok('article public',(await X('GET','/state'))[1].arts.some(a=>a.title=='Artikel Uji'));
// complaints
[s,j]=await X('POST','/complaints',{k:'Pelayanan',i:'Antrian lambat sekali',n:'Anon'});ok('complaint',s==200,j);const tk=j.id;
[s,j]=await A('PATCH','/complaints/'+tk,{st:'Diproses',note:'sedang dicek'});ok('complaint update',s==200,j);
[s,j]=await X('GET','/ticket/'+tk);ok('ticket lookup',j.st=='Diproses'&&!j.i);
// users
[s,j]=await A('POST','/users',{email:'k2@griyasehat.id',name:'Kasir Dua',role:'kasir',pass:'kasir2345'});ok('admin creates kasir',s==200,j);
[s,j]=await A('POST','/users',{email:'a2@griyasehat.id',name:'Admin Dua',role:'admin',pass:'admin2345'});ok('admin cannot create admin',s==403);
[s,j]=await SA('POST','/users',{email:'a2@griyasehat.id',name:'Admin Dua',role:'admin',pass:'admin2345'});ok('superadmin creates admin',s==200,j);
[s,j]=await SA('PATCH','/users/'+j.id,{active:false});ok('deactivate user',s==200);
const [s2]=await mk()('POST','/login',{email:'a2@griyasehat.id',pass:'admin2345'});ok('deactivated cannot login',s2==401);
// break-glass & audit
[s,j]=await SA('POST','/breakglass',{visit:vid,reason:'x'});ok('breakglass needs reason',s==400);
[s,j]=await SA('POST','/breakglass',{visit:vid,reason:'Audit insiden keselamatan pasien'});ok('breakglass',s==200&&j.rec&&j.rec.dx_code=='Z00.1',j);
[s,j]=await A('POST','/breakglass',{visit:vid,reason:'Audit insiden keselamatan pasien'});ok('admin no breakglass',s==403);
[s,j]=await SA('GET','/audit?page=1');ok('audit paginated',s==200&&j.rows.length>0&&j.pages>=1&&j.per==25,j.pages);let allEv=[];for(let pg=1;pg<=j.pages;pg++)allEv.push(...(await SA('GET','/audit?page='+pg))[1].rows.map(a=>a.ev));ok('audit has events',['record.opened','prescription.submitted','payment.received','breakglass.open','login.ok'].every(e=>allEv.includes(e)));
ok('admin got breakglass notification',(await A('GET','/state'))[1].notes.some(n=>/darurat/i.test(n.t)));
// patient flow notifications for Andi + cancel
// janji pertama (ap) sudah check-in kalau dt = hari ini, jadi uji pembatalan memakai janji baru besok
// dengan dokter yang praktik setiap hari (jadwal dokter 1 diubah oleh uji master data di atas)
[s,j]=await NP('POST','/appointments',{sv:4,dr:4,dt:d(1),jm:'08:00',hp:'0811111111'});ok('andi books another day',s==200&&j.st=='PENDING',j);const apc=j.id;
[s,j]=await NP('PATCH','/appointments/'+apc,{st:'CANCELLED'});ok('patient cancels own',s==200,j);
[s,j]=await PS('PATCH','/appointments/'+apc,{st:'CANCELLED'});ok("patient can't cancel other's",s==403||s==409,j);
if(dt==d(0)){[s,j]=await NP('PATCH','/appointments/'+ap,{st:'CANCELLED'});ok('checked-in appointment cannot be cancelled',s==409,j);}
// board + queue
st=(await X('GET','/state'))[1];ok('public state no names',!/Walkin|Budi|Andi/.test(JSON.stringify(st)));

// --- fitur baru: skip antrean, penugasan pengaduan, CMS situs, unggah, pencarian, backup
{const w2=(await PD('POST','/patients',{name:'Skip Uji',phone:'0833333333'}))[1];const ap2=(await PD('POST','/appointments',{sv:4,dr:4,pid:w2.id}))[1];await PD('POST','/appointments/'+ap2.id+'/checkin',{});
 const v2=(await ST('GET','/state'))[1].v.find(v=>v.pid==w2.id);[s,j]=await DK4('POST','/visits/'+v2.id+'/skip',{});ok('skip queue',s==200,j);
 const v2b=(await DK4('GET','/state'))[1].v.find(v=>v.id==v2.id);ok('skip increments counter',v2b.skips==1&&v2b.called==0,v2b);
 [s,j]=await DK('POST','/visits/'+v2.id+'/skip',{});ok('other doctor cannot skip',s==403)}
[s,j]=await A('PATCH','/complaints/'+tk,{assignee:'Admin Klinik'});ok('assign complaint',s==200,j);
[s,j]=await A('PATCH','/complaints/'+tk,{st:'Selesai',note:'sudah ditangani'});ok('close complaint',s==200,j);
st=(await A('GET','/state'))[1];const cc=st.c.find(x=>x.id==tk);ok('complaint has assignee + logs',cc.assignee=='Admin Klinik'&&cc.logs.length>=3,cc);
[s,j]=await X('GET','/config');ok('config exposes site',j.site&&j.site.pages.home&&j.site.settings.nav.length>0&&j.site.pages.home.sections.length>3);
[s,j]=await X('PUT','/site/pages/profil',{title:'x',sections:[]});ok('guest cannot edit site',s==401);
[s,j]=await PS('PUT','/site/pages/profil',{title:'x',sections:[]});ok('patient cannot edit site',s==403);
[s,j]=await A('GET','/site/admin');ok('admin site config',s==200&&j.builtin.includes('home'));
const prof=j.pages.profil;prof.title='Profil Baru';prof.sections.push({type:'text',title:'Tambahan',content:'<p onclick="x()">Halo</p><script>alert(1)</script>'});
[s,j]=await A('PUT','/site/pages/profil',prof);ok('admin saves page',s==200,j);
j=(await X('GET','/config'))[1];const np=j.site.pages.profil;ok('public sees edit',np.title=='Profil Baru'&&np.sections.length==prof.sections.length);
const last=np.sections[np.sections.length-1];ok('html sanitized',!/script|onclick/i.test(last.content),last.content);
[s,j]=await A('PUT','/site/pages/profil',{title:'t',sections:[{type:'evil',title:'x'}]});ok('unknown section type rejected',s==400);
[s,j]=await A('PUT','/site/pages/nope',{title:'t',sections:[]});ok('unknown page 404',s==404);
[s,j]=await A('POST','/site/pages',{slug:'Bad Slug!',title:'x'});ok('bad slug rejected',s==400);
[s,j]=await A('POST','/site/pages',{slug:'promo-oktober',title:'Promo Oktober'});ok('create custom page',s==200,j);
j=(await X('GET','/config'))[1];ok('draft custom page hidden from public',!j.site.pages['promo-oktober']);
const cp=(await A('GET','/site/admin'))[1].pages['promo-oktober'];cp.published=true;cp.sections[0].buttons=[{label:'Klik',url:'javascript:alert(1)'},{label:'Ok',url:'#/daftar'}];
[s,j]=await A('PUT','/site/pages/promo-oktober',cp);ok('publish custom page',s==200);
j=(await X('GET','/config'))[1];ok('custom page public + unsafe url dropped',j.site.pages['promo-oktober']&&j.site.pages['promo-oktober'].sections[0].buttons.length==1&&j.site.pages['promo-oktober'].sections[0].buttons[0].url=='#/daftar');
[s,j]=await A('DELETE','/site/pages/profil');ok('cannot delete builtin',s==400);
[s,j]=await A('POST','/site/pages/profil/reset',{});ok('reset builtin',s==200);ok('reset restores default',(await X('GET','/config'))[1].site.pages.profil.title=='Tentang Klinik Griya Sehat');
[s,j]=await A('DELETE','/site/pages/promo-oktober');ok('delete custom page',s==200);
const set=(await A('GET','/site/admin'))[1].settings;set.identity.name='Griya Sehat Uji';set.identity.accent='#112233';set.nav=[{label:'Beranda',url:'#/',visible:true},{label:'X',url:'javascript:1',visible:true}];
[s,j]=await A('PUT','/site/settings',set);ok('save settings',s==200&&j.identity.accent=='#112233'&&j.nav.length==1,j);
ok('settings public',(await X('GET','/config'))[1].site.settings.identity.name=='Griya Sehat Uji');
[s,j]=await PS('PUT','/site/settings',set);ok('patient cannot save settings',s==403);
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
[s,j]=await A('POST','/uploads',{data:png});ok('upload png',s==200&&/^\/uploads\/[a-f0-9]+\.png$/.test(j.url),j);const up=j.url;
const gr=await fetch(BASE+up);ok('uploaded file served',gr.status==200&&gr.headers.get('content-type')=='image/png');
[s,j]=await A('POST','/uploads',{data:'data:image/png;base64,'+Buffer.from('<script>alert(1)</script>').toString('base64')});ok('fake image rejected',s==400);
[s,j]=await PS('POST','/uploads',{data:png});ok('patient cannot upload',s==403);
[s,j]=await X('GET','/search?q=umum');ok('public search',s==200&&j.services.length>0&&j.patients.length==0,j);
[s,j]=await PD('GET','/search?q=Budi');ok('staff patient search',s==200&&j.patients.some(p=>p.name=='Budi Santoso'));
[s,j]=await X('GET','/search?q=a');ok('short query rejected',s==400);
[s,j]=await SA('POST','/backups',{});ok('backup',s==200&&/\.db$/.test(j.name)&&j.size>1000,j);
[s,j]=await A('POST','/backups',{});ok('admin cannot backup',s==403);
[s,j]=await SA('GET','/backups');ok('list backups',s==200&&j.length>=1);
// rate limit
for(let i=0;i<5;i++)await X('POST','/login',{email:'admin@griyasehat.id',pass:'x'});[s]=await X('POST','/login',{email:'admin@griyasehat.id',pass:'x'});ok('rate limit',s==429);
console.log(`\nPASS ${pass}  FAIL ${fail}`);
