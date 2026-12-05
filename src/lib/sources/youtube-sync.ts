import { getJobBySourceExternal, saveJob } from "../db";
import type { JobInput } from "../job-schema";
import { normalizeYouTubeItem, type YouTubeItem } from "./youtube";

export const DEFAULT_QUERIES = [
  "vaga editor de vídeo",
  "vaga editor de video",
  "contratar editor de video",
  "vaga editor youtube",
  "freelance editor de video",
  "vaga after effects",
  "vaga premiere pro",
];

export const SEARCH_COST_UNITS = 1;

export type SyncResult = {
  newJobs: number;
  updatedJobs: number;
  skipped: number;
  quotaUnits: number;
  saved: JobInput[];
  dryRun: boolean;
};

export class YouTubeApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly reason?: string,
    readonly quotaExceeded = false,
  ) {
    super(message);
    this.name = "YouTubeApiError";
  }
}

type FetchImpl = typeof fetch;

type SaveResult = { created: boolean };

async function searchYouTube(
  query: string,
  apiKey: string,
  publishedAfter: string,
  maxResults: number,
  fetchImpl: FetchImpl,
) {
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("order", "date");
  url.searchParams.set("publishedAfter", publishedAfter);
  url.searchParams.set("relevanceLanguage", "pt");
  url.searchParams.set("regionCode", "BR");
  url.searchParams.set("key", apiKey);

  const response = await fetchImpl(url, { headers: { Accept: "application/json" } });
  const quotaUnits = Number(response.headers.get("x-goog-quota-units") ?? 0);

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { error?: { errors?: { reason?: string }[] } }
      | null;
    const reason = body?.error?.errors?.[0]?.reason;
    throw new YouTubeApiError(
      `YouTube API ${response.status}${reason ? ` (${reason})` : ""}`,
      response.status,
      reason,
      response.status === 403 &&
        (reason === "quotaExceeded" || reason === "dailyLimitExceeded"),
    );
  }

  const payload = (await response.json()) as { items?: YouTubeItem[] };
  return { items: payload.items ?? [], quotaUnits };
}

const defaultSave = (job: JobInput): SaveResult => {
  if (!job.externalId) throw new Error("Vaga sem externalId");
  const exists = getJobBySourceExternal(job.source, job.externalId);
  saveJob(job);
  return { created: !exists };
};

export async function runYouTubeSync(options: {
  apiKey: string;
  queries?: string[];
  days?: number;
  limit?: number;
  dryRun?: boolean;
  fetchImpl?: FetchImpl;
  save?: (job: JobInput) => SaveResult | Promise<SaveResult>;
  onJob?: (job: JobInput, status: "new" | "updated" | "dry-run") => void;
}): Promise<SyncResult> {
  const queries = options.queries ?? DEFAULT_QUERIES;
  const days = options.days ?? 30;
  const limit = Math.max(1, Math.min(50, options.limit ?? 50));
  const publishedAfter = new Date(Date.now() - days * 86_400_000).toISOString();
  const fetchImpl = options.fetchImpl ?? fetch;
  const save = options.save ?? defaultSave;

  const seen = new Set<string>();
  const saved: JobInput[] = [];
  let newJobs = 0;
  let updatedJobs = 0;
  let skipped = 0;
  let quotaUnits = 0;

  for (const query of queries) {
    const { items, quotaUnits: used } = await searchYouTube(
      query,
      options.apiKey,
      publishedAfter,
      limit,
      fetchImpl,
    );
    quotaUnits += used;

    for (const item of items) {
      const videoId =
        typeof item.id === "string" ? item.id : item.id?.videoId?.trim();
      if (!videoId || seen.has(videoId)) {
        skipped += 1;
        continue;
      }
      seen.add(videoId);

      const job = normalizeYouTubeItem(item);
      if (!job) {
        skipped += 1;
        continue;
      }

      if (options.dryRun) {
        options.onJob?.(job, "dry-run");
        continue;
      }

      const result = await save(job);
      if (result.created) newJobs += 1;
      else updatedJobs += 1;
      saved.push(job);
      options.onJob?.(job, result.created ? "new" : "updated");
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  return { newJobs, updatedJobs, skipped, quotaUnits, saved, dryRun: Boolean(options.dryRun) };
}