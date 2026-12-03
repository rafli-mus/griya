// Artikel dan pengumuman: buat (draf/terbit) dan ubah status terbit/draft/arsip.
const { run, now } = require('../Models/Database');
const V = require('../Algorithms/Security/ValidationAlgorithm');
const { au } = require('../Algorithms/Security/AuditLogAlgorithm');
exports.create = (u, b) => { const id = run('INSERT INTO articles(title,body,type,st,author,at) VALUES(?,?,?,?,?,?)', V.str(b.title, 150, 3), V.sanitizeHtml(V.str(b.body, 4000, 3)), b.type === 'pengumuman' ? 'pengumuman' : 'artikel', b.publish ? 'terbit' : 'draft', u.name, now()).lastInsertRowid; au(u, 'article.created', id); return { id } };
exports.setStatus = (u, id, st) => { if (!['terbit', 'draft', 'arsip'].includes(st)) throw V.E(400, 'Status tidak valid'); run('UPDATE articles SET st=? WHERE id=?', st, id); au(u, 'article.' + st, id) };
