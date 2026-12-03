// Titik masuk: zona waktu -> migrasi -> seed (bila kosong) -> rute -> penjadwal -> server HTTP.
process.env.TZ = process.env.TZ || 'Asia/Jakarta';
const { db } = require('./app/Models/Database');
require('./database/migrations/001_init').up(db);
require('./database/seeders/DemoSeeder').seedIfEmpty();
require('./routes/api');
const web = require('./routes/web');
const server = require('./app/Http/Kernel')({ web });
const port = process.env.PORT || 3000;
server.listen(port, () => console.log('SIGRIYA berjalan di http://localhost:' + port));
require('./routes/console').start();
