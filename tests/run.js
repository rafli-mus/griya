// Penjalan uji: unit (node --test) lalu fitur (server nyata pada database sementara).
const { spawn, spawnSync } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs');
const u = spawnSync(process.execPath, ['--test', '--no-warnings', path.join(__dirname, 'Unit', 'algorithms.test.js')], { stdio: 'inherit' }); if (u.status) process.exit(u.status);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sgf-')), port = 3900 + Math.floor(Math.random() * 90);
const srv = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '..', 'server.js')], { env: { ...process.env, STORAGE_DIR: dir, PORT: port }, stdio: 'ignore' });
setTimeout(() => { const f = spawnSync(process.execPath, [path.join(__dirname, 'Feature', 'api_flow.test.mjs')], { stdio: 'inherit', env: { ...process.env, TEST_URL: 'http://localhost:' + port } }); srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(f.status || 0) }, 2000);
