import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "cutjob.db");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const KEEP = 30;

if (!fs.existsSync(DB_PATH)) {
  console.error(`Banco não encontrado: ${DB_PATH}`);
  process.exit(1);
}

fs.mkdirSync(BACKUP_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
let target = path.join(BACKUP_DIR, `cutjob-${stamp}.db`);
let suffix = 2;
while (fs.existsSync(target)) {
  target = path.join(BACKUP_DIR, `cutjob-${stamp}-${suffix}.db`);
  suffix += 1;
}

db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
db.close();

const size = fs.statSync(target).size;
const backups = fs
  .readdirSync(BACKUP_DIR)
  .filter((name) => name.endsWith(".db"))
  .map((name) => ({ name, mtime: fs.statSync(path.join(BACKUP_DIR, name)).mtime.getTime() }))
  .sort((a, b) => b.mtime - a.mtime);

for (const old of backups.slice(KEEP)) {
  fs.unlinkSync(path.join(BACKUP_DIR, old.name));
}

console.log(`Backup criado: ${target} (${(size / 1024 / 1024).toFixed(2)} MB). Retenção: ${KEEP}.`);