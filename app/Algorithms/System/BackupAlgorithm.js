// Algoritma backup: VACUUM INTO membuat salinan database yang konsisten (aman saat sedang dipakai) ->
// simpan di storage/backups dengan cap waktu -> simpan 14 salinan terbaru, hapus yang lebih lama.
const fs = require('fs'), path = require('path');
const { db, STORAGE } = require('../../Models/Database');
const dir = path.join(STORAGE, 'backups');
exports.list = () => fs.readdirSync(dir).filter(f => f.endsWith('.db')).sort().reverse().map(f => ({ name: f, size: fs.statSync(path.join(dir, f)).size }));
exports.run = () => {
  const name = 'griya-' + new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12) + '-' + Date.now() % 1000 + '.db', p = path.join(dir, name);
  db.exec(`VACUUM INTO '${p.replace(/'/g, "''")}'`);
  exports.list().slice(14).forEach(f => fs.unlinkSync(path.join(dir, f.name)));
  return { name, size: fs.statSync(p).size };
};
