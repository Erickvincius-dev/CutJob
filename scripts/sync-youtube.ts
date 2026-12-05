import { pathToFileURL } from "node:url";
import { runYouTubeSync, YouTubeApiError } from "../src/lib/sources/youtube-sync";
import { LEVELS, WORK_TYPES } from "../src/lib/constants";
import type { JobInput } from "../src/lib/job-schema";
import { loadEnv } from "./load-env";

function printJob(job: JobInput, status: "dry-run" | "new" | "updated") {
  const label = status === "dry-run" ? "dry-run" : status === "new" ? "novo" : "atualizado";
  const tools = job.tools.length > 0 ? job.tools.join(", ") : "nenhuma";

  console.log(`\n[${label}] ${job.title}`);
  console.log(`  ${job.sourceUrl}`);
  console.log(
    `  ${job.sourceLabel} · ${job.postedAt} · ${LEVELS[job.level]} · ${WORK_TYPES[job.employmentType]}` +
      (job.salary ? ` · ${job.salary}` : ""),
  );
  console.log(`  ferramentas: ${tools}`);
  const description = job.description.replace(/\s+/g, " ").trim();
  console.log(`  descricao: ${description.slice(0, 220)}${description.length > 220 ? "..." : ""}`);
}

export async function main(argv: string[] = process.argv.slice(2)) {
  loadEnv();

  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    console.error("YOUTUBE_API_KEY não definida.");
    console.error("Adicione YOUTUBE_API_KEY=sua-chave no .env.local e rode novamente.");
    process.exitCode = 1;
    return;
  }

  const dryRun = argv.includes("--dry-run");
  const query = argv.find((arg) => arg.startsWith("--query="))?.split("=").slice(1).join("=");
  const queries = query ? [query] : undefined;
  const daysValue = Number(argv.find((arg) => arg.startsWith("--days="))?.split("=")[1] ?? 30);
  const limitValue = Number(argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1] ?? 50);
  const days = Number.isFinite(daysValue) && daysValue > 0 ? daysValue : 30;
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? Math.min(50, limitValue) : 50;

  console.log(
    `Coletando do YouTube: últimas ${days} dias, até ${limit} resultados por busca${dryRun ? " (dry-run)" : ""}.`,
  );

  const result = await runYouTubeSync({
    apiKey,
    queries,
    days,
    limit,
    dryRun,
    onJob: (job, status) => printJob(job, status),
  });

  console.log(
    `\nResumo: ${result.newJobs} novos, ${result.updatedJobs} atualizados, ${result.skipped} ignorados, ${result.quotaUnits} unidades de cota.`,
  );

  if (result.dryRun) {
    console.log("Dry-run: nenhuma vaga foi salva.");
  } else if (result.newJobs + result.updatedJobs === 0) {
    console.log("Nenhuma vaga nova para salvar. Tente ampliar o período ou trocar as buscas.");
  }
}

const isDirectMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectMain) {
  main().catch((error: unknown) => {
    if (error instanceof YouTubeApiError) {
      if (error.quotaExceeded) {
        console.error(`Cota diária esgotada: ${error.message}`);
        console.error("Aguarde o reset da cota ou reduza o número de buscas.");
      } else if (error.status === 400 || error.status === 401) {
        console.error(`Chave ou permissão inválida: ${error.message}`);
        console.error("Verifique YOUTUBE_API_KEY e se a YouTube Data API v3 está habilitada no projeto.");
      } else {
        console.error(error.message);
      }
    } else {
      console.error("Falha inesperada:", error instanceof Error ? error.message : error);
    }
    process.exitCode = 1;
  });
}