import { runYtJobsSync, type YtJobsResult } from "../src/lib/sources/ytjobs";
import {
  runYtJobsSiteSync,
  type YtJobsSiteReconciliationResult,
  type YtJobsSiteResult,
} from "../src/lib/sources/ytjobs-site";
import { LEVELS, WORK_TYPES } from "../src/lib/constants";
import type { JobInput } from "../src/lib/job-schema";
import { loadEnv } from "./load-env";

function printJob(job: JobInput, status: "dry-run" | "new" | "updated") {
  const label = status === "dry-run" ? "dry-run" : status === "new" ? "novo" : "atualizado";
  const tools = job.tools.length > 0 ? job.tools.join(", ") : "nenhuma";

  console.log(`\n[${label}] ${job.title}`);
  console.log(`  ${job.sourceUrl}`);
  console.log(
    `  ${job.client ?? "YT Jobs"} · ${job.postedAt} · ${LEVELS[job.level]} · ${WORK_TYPES[job.employmentType]}` +
      (job.salary ? ` · ${job.salary}` : ""),
  );
  console.log(`  ferramentas: ${tools}`);
  const description = job.description.replace(/\s+/g, " ").trim();
  console.log(`  descricao: ${description.slice(0, 220)}${description.length > 220 ? "..." : ""}`);
}

function parseLimit(argv: string[], fallback: number, max: number): number {
  const raw = argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1];
  const value = Number(raw ?? fallback);
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return Math.min(max, Math.floor(value));
}

function parseSiteLimit(argv: string[], fallback: number, max: number): number {
  const raw = argv.find((arg) => arg.startsWith("--site-limit="))?.split("=")[1];
  const value = Number(raw ?? fallback);
  if (!Number.isFinite(value) || value < 0) return fallback;
  return Math.min(max, Math.floor(value));
}

function parseMaxPages(argv: string[], fallback: number): number {
  const raw = argv.find((arg) => arg.startsWith("--max-pages="))?.split("=")[1];
  const value = Number(raw ?? fallback);
  if (!Number.isFinite(value) || value < 1) return fallback;
  return Math.floor(value);
}

function parseMissingRuns(argv: string[], fallback: number, max: number): number {
  const raw = argv.find((arg) => arg.startsWith("--missing-runs="))?.split("=")[1];
  const value = Number(raw ?? fallback);
  if (!Number.isFinite(value) || value < 1) return fallback;
  return Math.min(max, Math.floor(value));
}

type SourceOutcome =
  | { name: string; result: YtJobsResult | YtJobsSiteResult }
  | { name: string; error: string };

async function runSource(
  name: string,
  run: () => Promise<YtJobsResult | YtJobsSiteResult>,
): Promise<SourceOutcome> {
  try {
    return { name, result: await run() };
  } catch (error) {
    return {
      name,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function isSiteResult(result: YtJobsResult | YtJobsSiteResult): result is YtJobsSiteResult {
  return "failed" in result;
}

function printReconciliation(
  result: YtJobsSiteReconciliationResult | undefined,
  dryRun: boolean,
) {
  if (!result) return;

  if (result.skipped) {
    console.log(`\n[Site] Reconciliação ignorada: ${result.skipped}`);
    return;
  }

  console.log(
    `\n[Site] Reconciliação: ${result.activeSourceJobs} editor(es) na fonte, ` +
      `${result.checked} vaga(s) gerenciada(s) conferida(s), ${result.present} presente(s), ` +
      `${result.missing} sem atualização, ${result.archived} arquivada(s)` +
      (result.wouldArchive ? `, ${result.wouldArchive} para arquivar` : "") +
      (dryRun ? " (dry-run: nada foi alterado.)" : "."),
  );
}

async function main(argv: string[]) {
  loadEnv();

  const dryRun = argv.includes("--dry-run");
  const allRoles = argv.includes("--all");
  const telegramOnly = argv.includes("--telegram-only");
  const siteOnly = argv.includes("--site-only");
  const reconcileOnly = argv.includes("--reconcile-only");
  const noReconcile = argv.includes("--no-reconcile");
  const missingRuns = parseMissingRuns(argv, 2, 365);

  if (telegramOnly && siteOnly) {
    console.error("Use --telegram-only ou --site-only, não os dois.");
    process.exitCode = 1;
    return;
  }

  if (reconcileOnly && (telegramOnly || noReconcile)) {
    console.error("Use --reconcile-only sem --telegram-only e sem --no-reconcile.");
    process.exitCode = 1;
    return;
  }

  const telegramLimit = parseLimit(argv, 20, 20);
  const siteLimit = parseSiteLimit(argv, argv.includes("--backfill") ? 0 : 50, 1000);
  const maxPages = parseMaxPages(argv, 20);

  const runTelegram = !reconcileOnly && !siteOnly;
  const runSite = reconcileOnly || !telegramOnly;

  if (reconcileOnly) {
    console.log(
      `Reconciliando a lista do site (sem salvar vagas)${dryRun ? " (dry-run)" : ""}. ` +
        `Arquivar após ${missingRuns} falta(s) na lista.`,
    );
  } else {
    const scope = telegramOnly
      ? "Telegram apenas"
      : siteOnly
        ? "site apenas"
        : "Telegram + site";

    console.log(
      `Coletando do YT Jobs (${scope})${dryRun ? " (dry-run)" : ""}. ` +
        `Telegram: últimas ${telegramLimit} publicações; ` +
        `Site: ${siteLimit === 0 ? "todas as páginas" : `até ${siteLimit} vagas`}.` +
        (!noReconcile ? " Reconciliando remoções/expirações." : ""),
    );
  }

  const outcomes: SourceOutcome[] = [];

  if (runTelegram) {
    outcomes.push(
      await runSource("Telegram", () =>
        runYtJobsSync({ dryRun, limit: telegramLimit, allRoles, onJob: printJob }),
      ),
    );
  }

  if (runSite) {
    outcomes.push(
      await runSource("Site", () =>
        runYtJobsSiteSync({
          dryRun,
          limit: reconcileOnly ? 0 : siteLimit,
          allRoles,
          maxPages,
          reconcile: !noReconcile,
          reconcileOnly,
          missingRuns,
          onJob: printJob,
          onLog: (message) => console.log(`  ${message}`),
        }),
      ),
    );
  }

  let failures = 0;

  for (const outcome of outcomes) {
    if ("error" in outcome) {
      failures += 1;
      console.error(`[${outcome.name}] Falha ao coletar: ${outcome.error}`);
      continue;
    }

    const { result } = outcome;

    if (reconcileOnly) {
      if (isSiteResult(result)) printReconciliation(result.reconciliation, dryRun);
      continue;
    }

    if (isSiteResult(result)) {
      console.log(
        `\n[Site] Resumo: ${result.newJobs} novos, ${result.updatedJobs} atualizados, ` +
          `${result.skipped} ignoradas, ${result.failed} falhas, ${result.candidates} processadas.`,
      );
      if (result.jobs.length === 0) {
        console.log(
          "Nenhuma vaga de editor encontrada no site nesta execução. " +
            "Aumente --site-limit, use --backfill ou use --all para outros cargos.",
        );
      }
      printReconciliation(result.reconciliation, dryRun);
    } else {
      console.log(
        `\n[Telegram] Resumo: ${result.newJobs} novos, ${result.updatedJobs} atualizados, ` +
          `${result.skipped} ignoradas, ${result.jobs.length} na página.`,
      );
      if (result.jobs.length === 0) {
        console.log("Nenhuma vaga de editor encontrada. Use --all para incluir outros cargos.");
      }
    }
  }

  if (failures > 0) process.exitCode = 1;
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error("Falha no coletor do YT Jobs:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});