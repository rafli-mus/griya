// Algoritma data obat: daftar obat dengan stok layak pakai (batch belum kedaluwarsa); tambah obat baru dengan kode unik.
const { run } = require('../../Models/Database');
const { drugList } = require('../../Models/Queries');
const V = require('../Security/ValidationAlgorithm');
const { au } = require('../Security/AuditLogAlgorithm');
exports.list = drugList;
exports.add = (u, b) => { try { const id = run('INSERT INTO drugs(code,name,unit,price,min_stock) VALUES(?,?,?,?,?)', V.str(b.code, 20, 1).toUpperCase(), V.str(b.name, 80, 2), V.str(b.unit, 20, 1), V.int(b.price, 0, 1e7), V.int(b.min_stock || 10, 0, 1e5)).lastInsertRowid; au(u, 'drug.created', id); return { id } } catch (e) { if (/UNIQUE/.test(e.message)) throw V.E(409, 'Kode obat sudah ada'); throw e } };
