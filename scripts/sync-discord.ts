import { pathToFileURL } from "node:url";
import { runDiscordSync } from "../src/lib/sources/discord";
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
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return Math.min(max, Math.floor(value));
}

export async function main(argv: string[] = process.argv.slice(2)) {
  loadEnv();

  const botToken = process.env.DISCORD_BOT_TOKEN?.trim();
  const channelId = process.env.DISCORD_CHANNEL_ID?.trim();

  if (!botToken || !channelId) {
    console.log("Pulando coleta do Discord: defina DISCORD_BOT_TOKEN e DISCORD_CHANNEL_ID no .env.local.");
    return;
  }

  const dryRun = argv.includes("--dry-run");
  const limit = parseLimit(argv, 50, 100);

  console.log(`Coletando do Discord: últimas ${limit} mensagens${dryRun ? " (dry-run)" : ""}.`);
  const result = await runDiscordSync({ botToken, channelId, limit, dryRun, onJob: printJob });

  console.log(`\n[Discord] ${result.newJobs} novos, ${result.updatedJobs} atualizados, ${result.skipped} ignorados.`);
  if (result.dryRun) {
    console.log("Dry-run: nenhuma vaga foi salva.");
  }
}

const isDirectMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectMain) {
  main().catch((error: unknown) => {
    console.error("Falha na coleta do Discord:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}