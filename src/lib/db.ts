import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { EmploymentType, Job, JobFilters, Level, ManagedBy, Source } from "./types";
import type { JobInput } from "./job-schema";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "cutjob.db");

type JobRow = {
  id: number;
  slug: string;
  title: string;
  description: string;
  client: string | null;
  source: Source;
  source_label: string | null;
  source_url: string;
  external_id: string | null;
  level: Level;
  employment_type: EmploymentType;
  salary: string | null;
  posted_at: string;
  clicks: number;
  active: number;
  managed_by: ManagedBy;
  last_seen_at: string | null;
  missing_count: number;
  first_missing_at: string | null;
  created_at: string;
};

let database: DatabaseSync | null = null;

function getConnection() {
  if (database) return database;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  migrate(db);
  database = db;
  return db;
}

type Migration = { version: number; description: string; up: string };

const SCHEMA_VERSION = 1;

const MIGRATIONS: Migration[] = [
  // Quando o schema mudar, adicione uma versão aqui. O runner faz backup
  // antes de aplicar e registra a versão em schema_migrations.
  // { version: 2, description: "Adicionar campo X", up: "ALTER TABLE jobs ADD COLUMN x TEXT" },
];

function backupBeforeMigration(db: DatabaseSync) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = path.join(DATA_DIR, "backups");
  fs.mkdirSync(dir, { recursive: true });
  let target = path.join(dir, `pre-migration-${stamp}.db`);
  let suffix = 2;
  while (fs.existsSync(target)) {
    target = path.join(dir, `pre-migration-${stamp}-${suffix}.db`);
    suffix += 1;
  }
  db.exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
}

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL,
      description TEXT
    );
  `);

  const applied = new Set(
    (db.prepare("SELECT version FROM schema_migrations").all() as { version: number }[]).map(
      (row) => row.version,
    ),
  );

  if (!applied.has(SCHEMA_VERSION)) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      client TEXT,
      source TEXT NOT NULL,
      source_label TEXT,
      source_url TEXT NOT NULL,
      external_id TEXT,
      level TEXT NOT NULL DEFAULT 'intermediario',
      employment_type TEXT NOT NULL DEFAULT 'remoto',
      salary TEXT,
      posted_at TEXT NOT NULL,
      clicks INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      managed_by TEXT NOT NULL DEFAULT 'manual',
      last_seen_at TEXT,
      missing_count INTEGER NOT NULL DEFAULT 0,
      first_missing_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS job_tools (
      job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      tool_id TEXT NOT NULL,
      PRIMARY KEY (job_id, tool_id)
    );

    CREATE UNIQUE INDEX IF NOT EXISTS jobs_slug_uq ON jobs(slug);
    CREATE UNIQUE INDEX IF NOT EXISTS jobs_source_external_uq
      ON jobs(source, external_id)
      WHERE external_id IS NOT NULL;
    CREATE INDEX IF NOT EXISTS jobs_active_posted ON jobs(active, posted_at DESC);
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const jobColumns = db.prepare("PRAGMA table_info(jobs)").all() as { name: string }[];
  const addJobColumn = (name: string, definition: string) => {
    if (!jobColumns.some((column) => column.name === name)) {
      db.exec(`ALTER TABLE jobs ADD COLUMN ${name} ${definition}`);
    }
  };

  addJobColumn("managed_by", "TEXT NOT NULL DEFAULT 'manual'");
  addJobColumn("last_seen_at", "TEXT");
  addJobColumn("missing_count", "INTEGER NOT NULL DEFAULT 0");
  addJobColumn("first_missing_at", "TEXT");

  db.exec(`
    UPDATE jobs
    SET last_seen_at = COALESCE(last_seen_at, updated_at, created_at)
    WHERE last_seen_at IS NULL;
  `);

  db.exec("CREATE INDEX IF NOT EXISTS jobs_managed_active ON jobs(managed_by, active)");

  const backfilled = db
    .prepare("SELECT 1 FROM app_meta WHERE key = 'ytjobs_site_managed_backfill'")
    .get();
  if (!backfilled) {
    db.exec(`
      UPDATE jobs
      SET managed_by = 'ytjobs-site'
      WHERE source = 'ytjobs'
        AND external_id LIKE 'ytjobs-%'
        AND managed_by = 'manual';
    `);
    db.prepare(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('ytjobs_site_managed_backfill', datetime('now'))",
    ).run();
  }

  db.prepare(`
    INSERT INTO schema_migrations (version, applied_at, description)
    VALUES (?, datetime('now'), ?)
  `).run(SCHEMA_VERSION, "Schema inicial");
  }

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;

    backupBeforeMigration(db);
    db.exec("BEGIN");
    try {
      db.exec(migration.up);
      db.prepare(`
        INSERT INTO schema_migrations (version, applied_at, description)
        VALUES (?, datetime('now'), ?)
      `).run(migration.version, migration.description);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

function hydrate(row: JobRow): Job {
  const db = getConnection();
  const toolRows = db
    .prepare("SELECT tool_id FROM job_tools WHERE job_id = ? ORDER BY tool_id")
    .all(row.id) as { tool_id: string }[];

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    client: row.client,
    source: row.source,
    sourceLabel: row.source_label,
    sourceUrl: row.source_url,
    externalId: row.external_id,
    managedBy: row.managed_by,
    level: row.level,
    employmentType: row.employment_type,
    salary: row.salary,
    tools: toolRows.map((tool) => tool.tool_id),
    postedAt: row.posted_at,
    clicks: row.clicks,
    active: row.active,
    createdAt: row.created_at,
  };
}

function replaceTools(db: DatabaseSync, jobId: number, toolIds: string[]) {
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM job_tools WHERE job_id = ?").run(jobId);
    const insert = db.prepare("INSERT OR IGNORE INTO job_tools (job_id, tool_id) VALUES (?, ?)");
    for (const toolId of new Set(toolIds)) insert.run(jobId, toolId);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function uniqueSlug(title: string) {
  const db = getConnection();
  const base = slugify(title) || "vaga";
  const exists = (slug: string) =>
    Boolean(db.prepare("SELECT 1 FROM jobs WHERE slug = ?").get(slug));

  if (!exists(base)) return base;
  for (let i = 2; i < 1000; i += 1) {
    const candidate = `${base}-${i}`;
    if (!exists(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export function saveJob(
  input: JobInput & { externalId?: string },
  options: { managedBy?: ManagedBy } = {},
): Job {
  const db = getConnection();
  const managedBy = options.managedBy ?? "manual";
  const externalId =
    input.externalId?.trim() ||
    `manual-${createHash("sha256").update(`${input.source}|${input.sourceUrl}`).digest("hex").slice(0, 20)}`;

  const existing = db
    .prepare("SELECT id FROM jobs WHERE source = ? AND external_id = ?")
    .get(input.source, externalId) as { id: number } | undefined;

  const now = new Date().toISOString();
  const postedAt = input.postedAt ?? new Date().toISOString().slice(0, 10);

  if (existing) {
    db.prepare(`
      UPDATE jobs SET
        title = ?, description = ?, client = ?, source_label = ?, source_url = ?,
        level = ?, employment_type = ?, salary = ?, posted_at = ?, updated_at = ?,
        last_seen_at = ?, missing_count = 0, first_missing_at = NULL
      WHERE id = ?
    `).run(
      input.title,
      input.description,
      input.client || null,
      input.sourceLabel || null,
      input.sourceUrl,
      input.level,
      input.employmentType,
      input.salary || null,
      postedAt,
      now,
      now,
      existing.id,
    );
    replaceTools(db, existing.id, input.tools);
    return hydrate(db.prepare("SELECT * FROM jobs WHERE id = ?").get(existing.id) as JobRow);
  }

  const slug = uniqueSlug(input.title);
  const info = db
    .prepare(`
      INSERT INTO jobs (
        slug, title, description, client, source, source_label, source_url, external_id,
        managed_by, last_seen_at, level, employment_type, salary, posted_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      input.title,
      input.description,
      input.client || null,
      input.source,
      input.sourceLabel || null,
      input.sourceUrl,
      externalId,
      managedBy,
      now,
      input.level,
      input.employmentType,
      input.salary || null,
      postedAt,
      now,
      now,
    );

  const jobId = Number(info.lastInsertRowid);
  replaceTools(db, jobId, input.tools);
  return hydrate(db.prepare("SELECT * FROM jobs WHERE id = ?").get(jobId) as JobRow);
}

function loadToolIds(ids: number[]) {
  const db = getConnection();
  const toolsByJob = new Map<number, string[]>();
  if (ids.length === 0) return toolsByJob;

  const placeholders = ids.map(() => "?").join(", ");
  const rows = db
    .prepare(`SELECT job_id, tool_id FROM job_tools WHERE job_id IN (${placeholders}) ORDER BY tool_id`)
    .all(...ids) as { job_id: number; tool_id: string }[];

  for (const row of rows) {
    const list = toolsByJob.get(row.job_id) ?? [];
    list.push(row.tool_id);
    toolsByJob.set(row.job_id, list);
  }
  return toolsByJob;
}

export function listJobs(
  filters: JobFilters,
  options: { limit?: number; offset?: number } = {},
): { jobs: Job[]; total: number } {
  const db = getConnection();
  const limit = Math.min(Math.max(options.limit ?? 300, 1), 1000);
  const offset = Math.max(options.offset ?? 0, 0);
  const where: string[] = ["j.active = 1"];
  const args: (string | number)[] = [];

  const q = filters.q.trim();
  if (q) {
    where.push("(j.title LIKE ? OR j.description LIKE ? OR j.client LIKE ? OR j.source_label LIKE ?)");
    const like = `%${q}%`;
    args.push(like, like, like, like);
  }

  if (filters.source) {
    where.push("j.source = ?");
    args.push(filters.source);
  }
  if (filters.level) {
    where.push("j.level = ?");
    args.push(filters.level);
  }
  if (filters.employmentType) {
    where.push("j.employment_type = ?");
    args.push(filters.employmentType);
  }
  if (filters.tool) {
    where.push("EXISTS (SELECT 1 FROM job_tools jt WHERE jt.job_id = j.id AND jt.tool_id = ?)");
    args.push(filters.tool);
  }

  const order = {
    newest: "j.posted_at DESC, j.created_at DESC",
    oldest: "j.posted_at ASC, j.created_at ASC",
    title: "j.title COLLATE NOCASE ASC",
  }[filters.sort];

  const rows = db
    .prepare(`SELECT j.* FROM jobs j WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...args, limit, offset) as JobRow[];

  const total = (
    db.prepare(`SELECT COUNT(*) AS total FROM jobs j WHERE ${where.join(" AND ")}`).get(...args) as {
      total: number;
    }
  ).total;

  const toolsByJob = loadToolIds(rows.map((row) => row.id));
  const jobs = rows.map((row) => ({
    ...hydrate(row),
    tools: toolsByJob.get(row.id) ?? [],
  }));

  return { jobs, total };
}

export function getJobBySlug(slug: string): Job | null {
  const db = getConnection();
  const row = db.prepare("SELECT * FROM jobs WHERE slug = ? AND active = 1").get(slug) as
    | JobRow
    | undefined;
  return row ? hydrate(row) : null;
}

export function getJobById(id: number): Job | null {
  const db = getConnection();
  const row = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id) as JobRow | undefined;
  return row ? hydrate(row) : null;
}

export function getJobBySourceExternal(source: Source, externalId: string): Job | null {
  const db = getConnection();
  const row = db
    .prepare("SELECT * FROM jobs WHERE source = ? AND external_id = ?")
    .get(source, externalId) as JobRow | undefined;
  return row ? hydrate(row) : null;
}

export function listAllJobs(): Job[] {
  const db = getConnection();
  const rows = db.prepare("SELECT * FROM jobs ORDER BY active DESC, posted_at DESC, created_at DESC").all() as JobRow[];
  const toolsByJob = loadToolIds(rows.map((row) => row.id));
  return rows.map((row) => ({ ...hydrate(row), tools: toolsByJob.get(row.id) ?? [] }));
}

export function setJobActive(id: number, active: boolean) {
  getConnection().prepare("UPDATE jobs SET active = ?, updated_at = ? WHERE id = ?").run(
    active ? 1 : 0,
    new Date().toISOString(),
    id,
  );
}

export function deleteJob(id: number) {
  getConnection().prepare("DELETE FROM jobs WHERE id = ?").run(id);
}

export function recordClick(id: number) {
  getConnection().prepare("UPDATE jobs SET clicks = clicks + 1 WHERE id = ?").run(id);
}

export function getStats() {
  const row = getConnection()
    .prepare(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(active = 1), 0) AS active,
        COALESCE(SUM(clicks), 0) AS clicks
      FROM jobs
    `)
    .get() as { total: number; active: number; clicks: number };
  return row;
}

export type ReconcileYtJobsOptions = {
  missingRuns?: number;
  dryRun?: boolean;
  minSourceJobs?: number;
  onLog?: (message: string) => void;
};

export type ReconcileYtJobsResult = {
  checked: number;
  present: number;
  missing: number;
  archived: number;
  wouldArchive: number;
  dryRun: boolean;
  skipped?: string;
};

export function reconcileYtJobsSite(
  activeJobIds: Set<number>,
  options: ReconcileYtJobsOptions,
): ReconcileYtJobsResult {
  const db = getConnection();
  const dryRun = Boolean(options.dryRun);
  const missingRuns = Math.max(1, options.missingRuns ?? 2);
  const minSourceJobs = Math.max(0, options.minSourceJobs ?? 5);

  const rows = db.prepare(`
    SELECT id, external_id, title, missing_count, first_missing_at
    FROM jobs
    WHERE managed_by = 'ytjobs-site' AND active = 1 AND external_id IS NOT NULL
    ORDER BY id
  `).all() as Array<{
    id: number;
    external_id: string;
    title: string;
    missing_count: number;
    first_missing_at: string | null;
  }>;

  if (activeJobIds.size < minSourceJobs) {
    return {
      checked: rows.length,
      present: 0,
      missing: 0,
      archived: 0,
      wouldArchive: 0,
      dryRun,
      skipped: `A lista da fonte tem ${activeJobIds.size} editor(es), abaixo do mínimo de ${minSourceJobs}. Nada foi alterado.`,
    };
  }

  if (rows.length === 0) {
    return { checked: 0, present: 0, missing: 0, archived: 0, wouldArchive: 0, dryRun };
  }

  const now = new Date().toISOString();
  const present: typeof rows = [];
  const missing: typeof rows = [];

  for (const row of rows) {
    const match = /^ytjobs-(\d+)$/.exec(row.external_id);
    const id = match ? Number(match[1]) : Number.NaN;
    if (Number.isInteger(id) && activeJobIds.has(id)) present.push(row);
    else missing.push(row);
  }

  if (dryRun) {
    let wouldArchive = 0;
    for (const row of missing) {
      const nextCount = (row.missing_count ?? 0) + 1;
      if (nextCount >= missingRuns) wouldArchive += 1;
      options.onLog?.(
        nextCount >= missingRuns
          ? `[reconcile] Seria arquivada "${row.title}" (${row.external_id}); faltou em ${nextCount}/${missingRuns} (dry-run).`
          : `[reconcile] "${row.title}" (${row.external_id}) não está mais na lista; faltou ${nextCount}/${missingRuns} (dry-run).`,
      );
    }
    return {
      checked: rows.length,
      present: present.length,
      missing: missing.length,
      archived: 0,
      wouldArchive,
      dryRun,
    };
  }

  let archived = 0;
  db.exec("BEGIN");
  try {
    const reset = db.prepare(`
      UPDATE jobs
      SET missing_count = 0, first_missing_at = NULL, last_seen_at = ?
      WHERE id = ?
    `);
    for (const row of present) reset.run(now, row.id);

    const increment = db.prepare(`
      UPDATE jobs
      SET missing_count = missing_count + 1, first_missing_at = COALESCE(first_missing_at, ?)
      WHERE id = ?
    `);
    const archive = db.prepare(`
      UPDATE jobs
      SET active = 0, updated_at = ?, missing_count = ?, first_missing_at = COALESCE(first_missing_at, ?)
      WHERE id = ?
    `);

    for (const row of missing) {
      const nextCount = (row.missing_count ?? 0) + 1;
      if (nextCount >= missingRuns) {
        archive.run(now, nextCount, now, row.id);
        archived += 1;
        options.onLog?.(
          `[reconcile] Arquivada "${row.title}" (${row.external_id}); faltou em ${nextCount}/${missingRuns}.`,
        );
      } else {
        increment.run(now, row.id);
        options.onLog?.(
          `[reconcile] "${row.title}" (${row.external_id}) não está mais na lista; faltou ${nextCount}/${missingRuns}.`,
        );
      }
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return {
    checked: rows.length,
    present: present.length,
    missing: missing.length,
    archived,
    wouldArchive: 0,
    dryRun,
  };
}

export function resetJobs() {
  const db = getConnection();
  db.exec("DELETE FROM job_tools; DELETE FROM jobs;");
}