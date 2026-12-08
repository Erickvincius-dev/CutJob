import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { getStats } from "../src/lib/db";
import { loadEnv } from "./load-env";

const DATA_DIR = path.join(process.cwd(), "data");
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const HEALTH_PATH = path.join(DATA_DIR, "health.json");

type SyncStatus = {
  startedAt?: string;
  finishedAt?: string;
  exitCode?: number;
  ok?: boolean;
  sources?: { name: string; exitCode?: number; ok?: boolean }[];
};

type Backup = {
  name: string;
  mtime: Date;
};

function readJson<T>(name: string): T | null {
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

loadEnv();

const alerts: string[] = [];
const status = readJson<SyncStatus>("sync-status.json");

if (!status || !status.finishedAt) {
  alerts.push("Nenhuma sincronização registrada em data/sync-status.json.");
} else {
  const finished = new Date(status.finishedAt);
  const ageHours = (Date.now() - finished.getTime()) / 3_600_000;

  if (Number.isNaN(ageHours) || ageHours > 3) {
    alerts.push(
      `Última sincronização há ${Number.isNaN(ageHours) ? "data inválida" : `${Math.floor(ageHours)}h`}.`,
    );
  }
  if (status.exitCode !== 0 || status.ok === false) {
    alerts.push("A última sincronização registrou falha.");
  }

  const syncSources = status.sources ?? [];
  const checkSource = (name: string, label: string, configured: boolean) => {
    if (!configured) return;
    const source = syncSources.find((item) => item.name === name);
    if (!source || source.exitCode !== 0) {
      alerts.push(`A coleta de ${label} não está passando. Veja data/sync.log.`);
    }
  };

  checkSource(
    "discord",
    "Discord",
    Boolean(process.env.DISCORD_BOT_TOKEN?.trim() && process.env.DISCORD_CHANNEL_ID?.trim()),
  );
  checkSource("x", "X", Boolean(process.env.X_BEARER_TOKEN?.trim()));
}

const stats = getStats();
if (stats.total === 0) {
  alerts.push("O banco não tem vagas cadastradas.");
}

const backups: Backup[] = fs.existsSync(BACKUP_DIR)
  ? fs
      .readdirSync(BACKUP_DIR)
      .filter((name) => name.endsWith(".db"))
      .map((name) => ({ name, mtime: fs.statSync(path.join(BACKUP_DIR, name)).mtime }))
      .sort((a, b) => b.mtime.getTime() - a.mtime.getTime())
  : [];

const latestBackup = backups[0] ?? null;

if (!latestBackup) {
  alerts.push("Nenhum backup encontrado em data/backups.");
} else {
  const ageDays = (Date.now() - latestBackup.mtime.getTime()) / 86_400_000;
  if (ageDays > 2) {
    alerts.push(`Último backup com mais de 2 dias (${Math.floor(ageDays)} dias).`);
  }
}

const health = {
  ok: alerts.length === 0,
  checkedAt: new Date().toISOString(),
  alerts,
  jobCount: stats.total,
  backup: latestBackup
    ? { name: latestBackup.name, createdAt: latestBackup.mtime.toISOString() }
    : null,
};

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(HEALTH_PATH, JSON.stringify(health, null, 2), "utf8");
console.log(JSON.stringify(health, null, 2));

if (alerts.length > 0) {
  try {
    execFileSync("msg", ["*", `CUTJOB: ${alerts[0]}`], { stdio: "ignore" });
  } catch {
    // O `msg` pode não existir no Windows; o admin/log continuam funcionando.
  }
  process.exitCode = 1;
}