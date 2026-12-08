import fs from "node:fs";
import path from "node:path";
import { listAllJobs } from "./db";
import type { Source } from "./types";

type SyncSource = {
  name: string;
  exitCode?: number;
  ok?: boolean;
  script?: string;
};

type SyncStatus = {
  startedAt?: string;
  finishedAt?: string;
  exitCode?: number;
  ok?: boolean;
  sources?: SyncSource[];
};

export type SourceOverview = {
  source: Source;
  label: string;
  kind: "coletor" | "manual";
  configured: boolean;
  jobs: number;
  active: number;
  lastSync?: string;
  lastExitCode?: number;
  detail: string;
  instructions: string[];
  requiredEnv: string[];
};

type SourceInfo = {
  label: string;
  kind: "coletor" | "manual";
  detail: string;
  instructions: string[];
  requiredEnv: string[];
};

const DATA_DIR = path.join(process.cwd(), "data");

const INFO: Record<Source, SourceInfo> = {
  discord: {
    label: "Discord",
    kind: "coletor",
    detail: "Bot do Discord lê as últimas mensagens do canal e salva as vagas com o link original.",
    instructions: [
      "Crie um aplicativo/bot no Discord Developer Portal e convide para o servidor com permissão de ler mensagens e histórico.",
      "Ative a Message Content Intent quando precisar do texto.",
      "Copie o ID do canal de vagas (Configurações do canal > Ver ID).",
      "Coloque DISCORD_BOT_TOKEN e DISCORD_CHANNEL_ID no .env.local e reinicie o dev.",
      "Rode npm run sync:discord -- --dry-run e depois npm run sync:discord.",
    ],
    requiredEnv: ["DISCORD_BOT_TOKEN", "DISCORD_CHANNEL_ID"],
  },
  x: {
    label: "X / Twitter",
    kind: "coletor",
    detail: "Coletor opcional via API oficial v2 (busca recente). Não é scraping.",
    instructions: [
      "Crie um projeto/app no X Developer Portal e gere um Bearer Token da API v2.",
      "Coloque X_BEARER_TOKEN no .env.local e reinicie o dev.",
      "A API gratuita é limitada; a busca recente cobre uma janela curta (cerca de 7 dias).",
      "Rode npm run sync:x -- --dry-run e depois npm run sync:x.",
    ],
    requiredEnv: ["X_BEARER_TOKEN"],
  },
  instagram: {
    label: "Instagram",
    kind: "manual",
    detail: "Não há API pública para buscar vagas de perfis de terceiros. Cadastre manualmente ou importe JSON.",
    instructions: [
      "No /admin, em Nova vaga, selecione a fonte Instagram.",
      "Preencha título, descrição, link original, nível, formato e ferramentas.",
      "Ou use a importação JSON no /admin com source instagram.",
      "Não vou fazer scraping do Instagram.",
    ],
    requiredEnv: [],
  },
  linkedin: {
    label: "LinkedIn",
    kind: "manual",
    detail: "Não há API pública geral para vagas de terceiros. Cadastre manualmente ou importe JSON.",
    instructions: [
      "No /admin, em Nova vaga, selecione a fonte LinkedIn.",
      "Preencha título, descrição, link original, nível, formato e ferramentas.",
      "Ou use a importação JSON no /admin com source linkedin.",
      "Se você tiver acesso a uma API oficial/parceiro, me diga que eu integro.",
    ],
    requiredEnv: [],
  },
  youtube: {
    label: "YouTube",
    kind: "coletor",
    detail: "Coletor opcional via YouTube Data API; não é a fonte principal do YT Jobs.",
    instructions: [
      "A YOUTUBE_API_KEY já está definida no seu .env.local.",
      "Rode npm run sync:youtube -- --dry-run e depois npm run sync:youtube.",
      "O YouTube não é a fonte das vagas do YT Jobs; use o YT Jobs como principal.",
    ],
    requiredEnv: ["YOUTUBE_API_KEY"],
  },
  ytjobs: {
    label: "YT Jobs",
    kind: "coletor",
    detail: "Fonte principal: Telegram + site do YT Jobs. A tarefa roda a cada 30 minutos.",
    instructions: [
      "Não precisa ativar: é a fonte que já está populando o site.",
      "Para atualizar agora, rode npm run sync:ytjobs.",
      "A tarefa CUTJOB Sync roda o sync do YT Jobs.",
    ],
    requiredEnv: [],
  },
  site: {
    label: "Site / Outro",
    kind: "manual",
    detail: "Portais, sites de agências e listas comunitárias. Cadastro manual ou importação JSON.",
    instructions: [
      "No /admin, em Nova vaga, selecione Site / Outro.",
      "Ou use a importação JSON no /admin com source site.",
    ],
    requiredEnv: [],
  },
};

const ORDER: Source[] = ["discord", "x", "instagram", "linkedin", "youtube", "ytjobs", "site"];

function readJson<T>(name: string): T | null {
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

export function getSourceOverview(): SourceOverview[] {
  const jobs = listAllJobs();
  const counts = new Map<Source, { total: number; active: number }>();

  for (const job of jobs) {
    const current = counts.get(job.source) ?? { total: 0, active: 0 };
    current.total += 1;
    if (job.active) current.active += 1;
    counts.set(job.source, current);
  }

  const sync = readJson<SyncStatus>("sync-status.json");
  const syncSources = new Map((sync?.sources ?? []).map((source) => [source.name, source]));

  const envConfigured = {
    discord: Boolean(
      process.env.DISCORD_BOT_TOKEN?.trim() && process.env.DISCORD_CHANNEL_ID?.trim(),
    ),
    x: Boolean(process.env.X_BEARER_TOKEN?.trim()),
    youtube: Boolean(process.env.YOUTUBE_API_KEY?.trim()),
  };

  return ORDER.map((source) => {
    const info = INFO[source];
    const current = counts.get(source) ?? { total: 0, active: 0 };
    const sourceSync = syncSources.get(source);
    const configured =
      info.kind === "manual" || source === "ytjobs"
        ? true
        : Boolean(envConfigured[source as "discord" | "x" | "youtube"]);

    return {
      source,
      label: info.label,
      kind: info.kind,
      configured,
      jobs: current.total,
      active: current.active,
      lastSync: sync?.finishedAt,
      lastExitCode: sourceSync?.exitCode ?? (source === "ytjobs" ? sync?.exitCode : undefined),
      detail: info.detail,
      instructions: info.instructions,
      requiredEnv: info.requiredEnv,
    };
  });
}