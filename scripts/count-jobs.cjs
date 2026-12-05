const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('data/cutjob.db', { readOnly: true });
const row = db.prepare('SELECT COUNT(*) AS n FROM jobs WHERE active = 1').get();

process.stdout.write(String(row.n));
db.close();