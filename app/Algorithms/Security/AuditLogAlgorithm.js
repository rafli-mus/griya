// Algoritma audit log: setiap aksi penting menambah satu baris (siapa, peran, peristiwa, objek, detail, IP, waktu).
// Tabel bersifat hanya-tambah: tidak ada fungsi ubah/hapus di aplikasi.
const { run, now } = require('../../Models/Database');
const ctx = require('../../Services/RequestContext');
const au = (u, ev, obj, det) => run('INSERT INTO audit(uid,role,ev,obj,det,ip,at) VALUES(?,?,?,?,?,?,?)', u ? u.id : null, u ? u.role : 'guest', ev, obj == null ? '' : String(obj), det || '', ctx.ip, now());
module.exports = { au };
