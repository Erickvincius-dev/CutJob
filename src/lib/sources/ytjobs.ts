import * as cheerio from "cheerio";
import { getJobBySourceExternal, saveJob } from "../db";
import type { JobInput } from "../job-schema";
import { extractLevel, extractTools } from "./youtube";
import type { EmploymentType } from "../types";

const TELEGRAM_URL = "https://t.me/s/yt_jobs_co";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export type YtJobsOptions = {
  fetchImpl?: typeof fetch;
  limit?: number;
  allRoles?: boolean;
  dryRun?: boolean;
  save?: (job: JobInput) => { created: boolean } | Promise<{ created: boolean }>;
  onJob?: (job: JobInput, status: "new" | "updated" | "dry-run") => void;
};

export type YtJobsResult = {
  newJobs: number;
  updatedJobs: number;
  skipped: number;
  jobs: JobInput[];
  dryRun: boolean;
};

function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function jobIdFromUrl(url: string): string | null {
  const match = url.match(/\/job\/(\d+)/);
  return match?.[1] ?? null;
}

function cleanClient(previewTitle: string, text: string): string {
  const applyMatch = previewTitle.match(/APPLY NOW\s*\|\s*(.+)$/i);
  const raw = applyMatch?.[1] ?? text.split(/\bis looking for\b/i)[0] ?? "";
  return cleanText(raw)
    .replace(/\s*\(\d+(?:\.\d+)?\s*[KM]?\s*(?:subs?)?\)\s*/i, "")
    .slice(0, 120);
}

function extractTitle(previewDescription: string, text: string): string {
  const firstLine = previewDescription.split(/\s*\|\s*/)[0] ?? "";
  const role = cleanText(firstLine.split(/\s+—\s+/)[0]);
  if (role.length >= 3) return role.slice(0, 140);
  return cleanText(text.split("\n")[0]).slice(0, 140);
}

function extractSalary(text: string): string {
  const match = text.match(/\$\s?\d[\d,]*(?:\s*[-–—]\s*\$?\s?\d[\d.,]*)?/);
  return match ? cleanText(match[0]).slice(0, 80) : "";
}

function extractLocationType(text: string): EmploymentType {
  if (/\bremote\b|\bremoto\b/i.test(text)) return "remoto";
  if (/\bhybrid\b|\bh[ií]brido\b/i.test(text)) return "hibrido";
  if (/\bonsite\b|in[-\s]?office|\bpresencial\b/i.test(text)) return "presencial";
  return "nao-informado";
}

export function isVideoRole(title: string, description: string): boolean {
  const value = `${title}\n${description}`.toLowerCase();
  return /(video\s*(?:editor|editing|creator\s*&\s*editor)|editor\s+de\s+v[ií]deo|youtube\s*shorts?\s*editor|short[\s-]?form\s+editor|long[\s-]?form\s+editor|video\s*editing|editing\s+(?:service|services)\s+for|video\s*creator\s*&\s*editor)/i.test(value);
}

export function parseYtJobsHtml(
  html: string,
  options: { limit?: number; allRoles?: boolean } = {},
): JobInput[] {
  const $ = cheerio.load(html);
  const limit = Math.max(1, Math.min(20, options.limit ?? 20));
  const jobs: JobInput[] = [];
  const seen = new Set<string>();

  $("div.tgme_widget_message_wrap").each((_, element) => {
    if (jobs.length >= limit) return false;

    const $message = $(element);
    const preview = $message.find("a.tgme_widget_message_link_preview").first();
    const rawHref = preview.attr("href") ?? "";
    const jobId = jobIdFromUrl(rawHref);
    if (!jobId || seen.has(jobId)) return;
    seen.add(jobId);

    const previewTitle = cleanText(preview.find(".link_preview_title").text() ?? "");
    const previewDescription = cleanText(preview.find(".link_preview_description").text() ?? "");

    const $text = $message.find(".tgme_widget_message_text").first();
    $text.find("br").replaceWith("\n");
    const text = cleanText($text.text() ?? "").replace(
      /\s*\(\s*[\d.,]+\s*[KM]?\s*subs?\s*\)/gi,
      "",
    );

    const normalizedHref = rawHref.split("?")[0];
    const sourceUrl = /^https?:\/\//i.test(normalizedHref)
      ? normalizedHref
      : `https://ytjobs.co${normalizedHref}`;

    const title = extractTitle(previewDescription, text);
    if (!title) return;

    if (!options.allRoles && !isVideoRole(title, `${previewDescription}\n${text}`)) return;

    const descriptionSource = cleanText(text).length >= 30 ? cleanText(text) : previewDescription;
    const description = descriptionSource.slice(0, 8000);
    const postedAt =
      $message.find("time").first().attr("datetime")?.slice(0, 10) ??
      new Date().toISOString().slice(0, 10);

    jobs.push({
      title,
      description,
      client: cleanClient(previewTitle, text),
      source: "ytjobs",
      sourceLabel: "YT Jobs",
      sourceUrl,
      level: extractLevel(`${title}\n${description}`),
      employmentType: extractLocationType(`${previewDescription}\n${text}`),
      salary: extractSalary(text),
      tools: extractTools(`${title}\n${description}`),
      postedAt,
      externalId: `ytjobs-${jobId}`,
    });
  });

  return jobs;
}

const defaultSave = (job: JobInput): { created: boolean } => {
  if (!job.externalId) throw new Error("Vaga sem externalId");
  const exists = getJobBySourceExternal(job.source, job.externalId);
  saveJob(job, { managedBy: "ytjobs-telegram" });
  return { created: !exists };
};

export async function runYtJobsSync(options: YtJobsOptions = {}): Promise<YtJobsResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(TELEGRAM_URL, {
    headers: {
      "user-agent": USER_AGENT,
      accept: "text/html,application/xhtml+xml",
    },
  });

  if (!response.ok) {
    throw new Error(`Falha ao ler o canal do YT Jobs: HTTP ${response.status}.`);
  }

  const html = await response.text();
  const jobs = parseYtJobsHtml(html, {
    limit: options.limit,
    allRoles: options.allRoles,
  });
  const save = options.save ?? defaultSave;

  let newJobs = 0;
  let updatedJobs = 0;
  const parsed: JobInput[] = [];

  for (const job of jobs) {
    parsed.push(job);

    if (options.dryRun) {
      options.onJob?.(job, "dry-run");
      continue;
    }

    const result = await save(job);
    if (result.created) newJobs += 1;
    else updatedJobs += 1;
    options.onJob?.(job, result.created ? "new" : "updated");
  }

  return {
    newJobs,
    updatedJobs,
    skipped: 0,
    jobs: parsed,
    dryRun: Boolean(options.dryRun),
  };
}