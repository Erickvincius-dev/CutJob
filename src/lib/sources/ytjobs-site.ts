import * as cheerio from "cheerio";
import {
  getJobBySourceExternal,
  reconcileYtJobsSite,
  saveJob,
  type ReconcileYtJobsResult,
} from "../db";
import type { JobInput } from "../job-schema";
import { extractLevel, extractTools } from "./youtube";
import { isVideoRole } from "./ytjobs";
import type { EmploymentType, Level } from "../types";

const LIST_URL = "https://app.ytjobs.co/api/jobs";
const DETAIL_URL = "https://app.ytjobs.co/api/jobs/";
const PUBLIC_URL = "https://ytjobs.co";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const DEFAULT_LIMIT = 50;
const DEFAULT_MAX_PAGES = 20;
const DEFAULT_DELAY_MS = 300;

const CARD_EDITOR_RE =
  /(video\s*editor|editor\s+de\s+v[ií]deo|youtube\s*shorts?\s*editor|short[\s-]?form\s+editor|long[\s-]?form\s+editor|video\s*editing|editing\s+(?:service|services)\s+for|video\s*creator\s*&\s*editor|\beditor\b|\bediting\b)/i;

type FetchImpl = typeof fetch;

export type YtJobsSiteOptions = {
  fetchImpl?: FetchImpl;
  limit?: number;
  allRoles?: boolean;
  dryRun?: boolean;
  maxPages?: number;
  delayMs?: number;
  reconcile?: boolean;
  reconcileOnly?: boolean;
  missingRuns?: number;
  minSourceJobs?: number;
  save?: (job: JobInput) => { created: boolean } | Promise<{ created: boolean }>;
  onJob?: (job: JobInput, status: "new" | "updated" | "dry-run") => void;
  onLog?: (message: string) => void;
  onReconciliation?: (result: YtJobsSiteReconciliationResult) => void;
};

export type YtJobsSiteReconciliationResult = ReconcileYtJobsResult & {
  complete: boolean;
  activeSourceJobs: number;
};

export type YtJobsSiteResult = {
  newJobs: number;
  updatedJobs: number;
  skipped: number;
  failed: number;
  candidates: number;
  jobs: JobInput[];
  dryRun: boolean;
  reconciliation?: YtJobsSiteReconciliationResult;
  sourceTotal?: number;
  sourceComplete?: boolean;
};

function cleanText(value: unknown): string {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.8 ? cut.slice(0, lastSpace) : cut).trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: string, fetchImpl: FetchImpl, retries = 2): Promise<any> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchImpl(url, {
        headers: {
          "user-agent": USER_AGENT,
          accept: "application/json",
        },
        signal: AbortSignal.timeout(20_000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < retries) await sleep(400 * (attempt + 1));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Falha na requisição.");
}

function htmlToText(html: string): string {
  const $ = cheerio.load(html);
  $("br").replaceWith("\n");
  $("p, li, h1, h2, h3, h4, blockquote, pre").each((_, element) => {
    $(element).append("\n");
  });

  return $("body")
    .text()
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function cleanDescription(value: unknown): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const text = /^\s*</.test(raw) ? htmlToText(raw) : cleanText(raw);
  return text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function parsePostedAt(value: unknown): string {
  const raw = String(value ?? "").trim();
  const us = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (us) {
    const first = Number(us[1]);
    const second = Number(us[2]);
    const year = us[3];
    // O site usa MM/DD/AAAA; aceita DD/MM/AAAA apenas quando o primeiro
    // número não pode ser mês.
    const isMonthFirst = !(first > 12 && second <= 12);
    const month = isMonthFirst ? first : second;
    const day = isMonthFirst ? second : first;
    return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const date = new Date(raw);
  if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10);

  return new Date().toISOString().slice(0, 10);
}

function mapLocationType(value: unknown): EmploymentType {
  const text = String(value ?? "").toLowerCase();
  if (text.includes("remote") || text.includes("remoto")) return "remoto";
  if (text.includes("hybrid") || text.includes("hibrido") || text.includes("híbrido")) {
    return "hibrido";
  }
  if (
    text.includes("onsite") ||
    text.includes("on-site") ||
    text.includes("presencial") ||
    text.includes("in-office")
  ) {
    return "presencial";
  }
  return "nao-informado";
}

function mapLevel(minimumExperience: unknown, text: string): Level {
  const keywordLevel = extractLevel(text);
  if (keywordLevel !== "nao-informado") return keywordLevel;

  const years = Number(minimumExperience);
  if (Number.isFinite(years) && years > 0) {
    if (years <= 1) return "iniciante";
    if (years <= 4) return "intermediario";
    return "avancado";
  }
  return "nao-informado";
}

function formatSalary(min: unknown, max: unknown, jobType: unknown): string {
  const minNumber = Number(min);
  const maxNumber = Number(max);
  const hasMin = Number.isFinite(minNumber) && minNumber > 0;
  const hasMax = Number.isFinite(maxNumber) && maxNumber > 0;

  if (!hasMin && !hasMax) return "A combinar";

  const format = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;
  const range =
    hasMin && hasMax
      ? `${format(minNumber)}-${format(maxNumber)}`
      : hasMin
        ? format(minNumber)
        : format(maxNumber);

  return String(jobType) === "1" ? `${range} Per Project` : range;
}

function normalizeYtJobsSiteJob(raw: unknown, allRoles = false): JobInput | null {
  if (!raw || typeof raw !== "object") return null;

  const job = raw as Record<string, any>;
  const id = String(job.id ?? "");
  if (!/^\d+$/.test(id)) return null;

  if (job.status && !["active", "published", "open"].includes(String(job.status))) {
    return null;
  }

  const expiresAt = new Date(String(job.expiresAt ?? "")).getTime();
  if (job.expiresAt && Number.isFinite(expiresAt) && expiresAt < Date.now()) {
    return null;
  }

  const title = cleanText(job.jobTitle).slice(0, 140);
  if (title.length < 3) return null;

  const html = typeof job.htmlContent === "string" ? job.htmlContent : "";
  const description = cleanDescription(html || job.description || "");
  if (description.length < 30) return null;

  const companyName = typeof job.company === "string" ? job.company : job.company?.name;
  const client = cleanText(companyName) || "YT Jobs";

  const skillsText = Array.isArray(job.skills)
    ? job.skills
        .map((skill: any) => cleanText(skill?.name))
        .filter(Boolean)
        .join(" ")
    : "";

  const combined = `${title}\n${description}\n${skillsText}`;
  if (!allRoles && !isVideoRole(title, combined)) return null;

  return {
    title: truncate(title, 140),
    description: truncate(description, 8000),
    client,
    source: "ytjobs",
    sourceLabel: "YT Jobs",
    sourceUrl: `${PUBLIC_URL}/job/${id}`,
    level: mapLevel(job.minimumExperience, combined),
    employmentType: mapLocationType(job.locationType),
    salary: formatSalary(job.minSalary, job.maxSalary, job.jobType),
    tools: extractTools(combined),
    postedAt: parsePostedAt(job.createdAt),
    externalId: `ytjobs-${id}`,
  };
}

type JobCardsPage = {
  cards: any[];
  complete: boolean;
  total?: number;
};

async function fetchJobCards(
  fetchImpl: FetchImpl,
  maxPages: number,
  onLog?: (message: string) => void,
): Promise<JobCardsPage> {
  const cards: any[] = [];
  let page = 1;
  let complete = false;
  let total: number | undefined;

  while (page <= maxPages) {
    const params = new URLSearchParams({
      limit: "100",
      search: "",
      filter: "{}",
      page: String(page),
    });

    const payload = await fetchJson(`${LIST_URL}?${params.toString()}`, fetchImpl);
    const items = Array.isArray(payload?.data) ? payload.data : [];
    total = typeof payload?.meta?.total === "number" ? payload.meta.total : total;

    if (items.length === 0) {
      complete = true;
      break;
    }

    cards.push(...items);

    const lastPage = Number(payload?.meta?.last_page ?? page);
    onLog?.(`Página ${page}: ${items.length} vagas (total: ${payload?.meta?.total ?? "?"}).`);

    if (page >= lastPage) {
      complete = true;
      break;
    }
    page += 1;
    await sleep(250);
  }

  return { cards, complete, total };
}

function isActiveEditorCard(card: any): boolean {
  if (card?.status && !["active", "published", "open"].includes(String(card.status))) {
    return false;
  }

  if (card?.expiresAt) {
    const expiresAt = new Date(String(card.expiresAt)).getTime();
    if (Number.isFinite(expiresAt) && expiresAt < Date.now()) return false;
  }

  return CARD_EDITOR_RE.test(String(card?.jobTitle ?? ""));
}

function buildActiveJobIds(cards: any[]): Set<number> {
  const ids = new Set<number>();
  for (const card of cards) {
    if (!isActiveEditorCard(card)) continue;
    const id = Number(card?.id);
    if (Number.isInteger(id) && id > 0) ids.add(id);
  }
  return ids;
}

function reconcileCards(
  cards: any[],
  options: {
    complete: boolean;
    dryRun?: boolean;
    missingRuns?: number;
    minSourceJobs?: number;
    onLog?: (message: string) => void;
  },
): YtJobsSiteReconciliationResult {
  const activeJobIds = buildActiveJobIds(cards);
  const base = {
    complete: options.complete,
    activeSourceJobs: activeJobIds.size,
  };

  if (!options.complete) {
    return {
      ...base,
      checked: 0,
      present: 0,
      missing: 0,
      archived: 0,
      wouldArchive: 0,
      dryRun: Boolean(options.dryRun),
      skipped: "A listagem da fonte não foi completa; a reconciliacao foi ignorada.",
    };
  }

  const result = reconcileYtJobsSite(activeJobIds, {
    missingRuns: options.missingRuns,
    dryRun: options.dryRun,
    minSourceJobs: options.minSourceJobs,
    onLog: options.onLog,
  });

  if (result.skipped) options.onLog?.(`[reconcile] ${result.skipped}`);

  return { ...base, ...result };
}

const defaultSave = (job: JobInput): { created: boolean } => {
  if (!job.externalId) throw new Error("Vaga sem externalId");
  const exists = getJobBySourceExternal(job.source, job.externalId);
  saveJob(job, { managedBy: "ytjobs-site" });
  return { created: !exists };
};

export async function runYtJobsSiteSync(
  options: YtJobsSiteOptions = {},
): Promise<YtJobsSiteResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const maxPages = Math.max(1, options.maxPages ?? DEFAULT_MAX_PAGES);
  const delayMs = Math.max(0, options.delayMs ?? DEFAULT_DELAY_MS);
  const limit = Math.max(0, options.limit ?? DEFAULT_LIMIT);
  const save = options.save ?? defaultSave;

  const cardsPage = await fetchJobCards(fetchImpl, maxPages, options.onLog);
  const cards = cardsPage.cards;
  const reconcile = options.reconcile !== false;
  const reconcileOnly = Boolean(options.reconcileOnly);
  const seen = new Set<string>();
  const jobs: JobInput[] = [];
  let newJobs = 0;
  let updatedJobs = 0;
  let skipped = 0;
  let failed = 0;

  if (reconcileOnly) {
    const reconciliation = reconcileCards(cards, {
      complete: cardsPage.complete,
      dryRun: options.dryRun,
      missingRuns: options.missingRuns,
      minSourceJobs: options.minSourceJobs,
      onLog: options.onLog,
    });
    options.onReconciliation?.(reconciliation);
    return {
      newJobs: 0,
      updatedJobs: 0,
      skipped: 0,
      failed: 0,
      candidates: 0,
      jobs: [],
      dryRun: Boolean(options.dryRun),
      reconciliation,
      sourceTotal: cardsPage.total,
      sourceComplete: cardsPage.complete,
    };
  }

  for (const card of cards) {
    if (limit > 0 && jobs.length >= limit) break;

    const id = String(card?.id ?? "");
    if (!/^\d+$/.test(id) || seen.has(id)) {
      skipped += 1;
      continue;
    }
    seen.add(id);

    if (card?.status && !["active", "published", "open"].includes(String(card.status))) {
      skipped += 1;
      continue;
    }

    if (card?.expiresAt) {
      const expiresAt = new Date(String(card.expiresAt)).getTime();
      if (Number.isFinite(expiresAt) && expiresAt < Date.now()) {
        skipped += 1;
        continue;
      }
    }

    if (!options.allRoles && !CARD_EDITOR_RE.test(String(card?.jobTitle ?? ""))) {
      skipped += 1;
      continue;
    }

    try {
      await sleep(delayMs);
      const detail = await fetchJson(`${DETAIL_URL}${id}`, fetchImpl);
      const job = normalizeYtJobsSiteJob(detail, Boolean(options.allRoles));
      if (!job) {
        skipped += 1;
        continue;
      }

      jobs.push(job);

      if (options.dryRun) {
        options.onJob?.(job, "dry-run");
        continue;
      }

      const result = await save(job);
      if (result.created) newJobs += 1;
      else updatedJobs += 1;
      options.onJob?.(job, result.created ? "new" : "updated");
    } catch (error) {
      failed += 1;
      options.onLog?.(
        `Falha ao processar a vaga ${id}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  let reconciliation: YtJobsSiteReconciliationResult | undefined;
  if (reconcile) {
    reconciliation = reconcileCards(cards, {
      complete: cardsPage.complete,
      dryRun: options.dryRun,
      missingRuns: options.missingRuns,
      minSourceJobs: options.minSourceJobs,
      onLog: options.onLog,
    });
    options.onReconciliation?.(reconciliation);
  }

  return {
    newJobs,
    updatedJobs,
    skipped,
    failed,
    candidates: jobs.length,
    jobs,
    dryRun: Boolean(options.dryRun),
    reconciliation,
    sourceTotal: cardsPage.total,
    sourceComplete: cardsPage.complete,
  };
}