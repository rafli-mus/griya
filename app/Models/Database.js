// Koneksi database SQLite + helper query. Satu-satunya tempat yang membuka database.
const fs = require('fs'), path = require('path');
const { DatabaseSync } = require('node:sqlite');
const ROOT = path.join(__dirname, '..', '..');
const STORAGE = process.env.STORAGE_DIR || path.join(ROOT, 'storage');
fs.mkdirSync(path.join(STORAGE, 'uploads'), { recursive: true });
fs.mkdirSync(path.join(STORAGE, 'backups'), { recursive: true });
const FILE = process.env.DB_FILE || path.join(STORAGE, 'griya.db');
const db = new DatabaseSync(FILE);
const q1 = (s, ...a) => db.prepare(s).get(...a), qa = (s, ...a) => db.prepare(s).all(...a), run = (s, ...a) => db.prepare(s).run(...a);
const tx = f => { db.exec('BEGIN IMMEDIATE'); try { const r = f(); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } };
const today = o => { const d = new Date(); d.setDate(d.getDate() + (o || 0)); return d.toLocaleDateString('sv-SE') };
const now = () => Date.now();
module.exports = { db, FILE, ROOT, STORAGE, q1, qa, run, tx, today, now };
