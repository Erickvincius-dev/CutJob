import { pathToFileURL } from "node:url";
import { runXSync } from "../src/lib/sources/x";
import { LEVELS, WORK_TYPES } from "../src/lib/constants";
import type { JobInput } from "../src/lib/job-schema";
import { MISSING_FIELD_LABELS, jobMissingFields } from "../src/lib/job-quality";
import { loadEnv } from "./load-env";

function printJob(job: JobInput, status: "dry-run" | "new" | "updated") {
  const label = status === "dry-run" ? "dry-run" : status === "new" ? "novo" : "atualizado";
  const tools = job.tools.length > 0 ? job.tools.join(", ") : "nenhuma";
  const missing = jobMissingFields(job);

  console.log(`\n[${label}] ${job.title}`);
  console.log(`  ${job.sourceUrl}`);
  console.log(
    `  ${job.sourceLabel} · ${job.postedAt} · ${LEVELS[job.level]} · ${WORK_TYPES[job.employmentType]}` +
      (job.salary ? ` · ${job.salary}` : ""),
  );
  console.log(`  ferramentas: ${tools}`);
  if (missing.length > 0) {
    console.log(`  faltando: ${missing.map((field) => MISSING_FIELD_LABELS[field]).join(", ")}`);
  }
  const description = job.description.replace(/\s+/g, " ").trim();
  console.log(`  descricao: ${description.slice(0, 220)}${description.length > 220 ? "..." : ""}`);
}

function parseLimit(argv: string[], fallback: number, max: number): number {
  const raw = argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1];
  const value = Number(raw ?? fallback);
  if (!Number.isFinite(value) || value < 10) return fallback;
  return Math.min(max, Math.floor(value));
}

export async function main(argv: string[] = process.argv.slice(2)) {
  loadEnv();

  const bearerToken = process.env.X_BEARER_TOKEN?.trim();
  if (!bearerToken) {
    console.log("Pulando coleta do X: defina X_BEARER_TOKEN no .env.local.");
    return;
  }

  const dryRun = argv.includes("--dry-run");
  const query = argv.find((arg) => arg.startsWith("--query="))?.split("=").slice(1).join("=");
  const limit = parseLimit(argv, 50, 100);

  console.log(
    `Coletando do X: até ${limit} resultados${dryRun ? " (dry-run)" : ""}.` +
      (query ? ` Query: ${query}` : ""),
  );
  const result = await runXSync({ bearerToken, query, limit, dryRun, onJob: printJob });

  console.log(`\n[X] ${result.newJobs} novos, ${result.updatedJobs} atualizados, ${result.skipped} ignorados.`);
  if (result.dryRun) {
    console.log("Dry-run: nenhuma vaga foi salva.");
  }
}

const isDirectMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectMain) {
  main().catch((error: unknown) => {
    console.error("Falha na coleta do X:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}