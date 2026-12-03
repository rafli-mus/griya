// Unggah gambar (logo, gambar section): data URL base64 -> cek tipe dari byte awal (bukan nama file) -> maks 1,5 MB
// -> nama acak -> simpan di storage/uploads -> kembalikan URL /uploads/...
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { STORAGE } = require('../Models/Database');
const { E } = require('../Algorithms/Security/ValidationAlgorithm');
const { au } = require('../Algorithms/Security/AuditLogAlgorithm');
const kind = b => b.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'png' : b.slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg' : b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP' ? 'webp' : null;
exports.saveImage = (u, body) => {
  const m = /^data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.data || '')); if (!m) throw E(400, 'Format gambar tidak valid');
  const buf = Buffer.from(m[1], 'base64'); if (buf.length > 1.5 * 1024 * 1024) throw E(400, 'Ukuran gambar maksimal 1,5 MB');
  const ext = kind(buf); if (!ext) throw E(400, 'Hanya PNG, JPG, atau WEBP');
  const name = crypto.randomBytes(10).toString('hex') + '.' + ext; fs.writeFileSync(path.join(STORAGE, 'uploads', name), buf); au(u, 'upload.image', name); return { url: '/uploads/' + name };
};
