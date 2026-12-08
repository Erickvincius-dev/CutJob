import { getJobBySourceExternal, saveJob } from "../db";
import type { JobInput } from "../job-schema";
import { extractLevel, extractSalary, extractTools, extractWorkType, looksLikeJob } from "./youtube";

type XTweet = {
  id: string;
  text?: string;
  created_at?: string;
  author_id?: string;
};

type XUser = {
  id: string;
  username?: string;
  name?: string;
};

export type XSyncOptions = {
  bearerToken: string;
  query?: string;
  limit?: number;
  dryRun?: boolean;
  fetchImpl?: typeof fetch;
  onJob?: (job: JobInput, status: "new" | "updated" | "dry-run") => void;
};

export type XSyncResult = {
  newJobs: number;
  updatedJobs: number;
  skipped: number;
  jobs: JobInput[];
  dryRun: boolean;
};

export async function runXSync(options: XSyncOptions): Promise<XSyncResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const query = options.query ?? '"vaga editor" OR "vagas de edição" -filter:replies';
  const limit = Math.min(100, Math.max(10, options.limit ?? 50));
  const headers = {
    authorization: `Bearer ${options.bearerToken}`,
    "user-agent": "cutjob-sync/1.0",
    accept: "application/json",
  };

  let newJobs = 0;
  let updatedJobs = 0;
  let skipped = 0;
  const jobs: JobInput[] = [];
  const seen = new Set<string>();
  let nextToken: string | undefined;

  do {
    const params = new URLSearchParams({
      query,
      max_results: "100",
      "tweet.fields": "created_at,author_id",
      expansions: "author_id",
    });
    if (nextToken) params.set("next_token", nextToken);

    const response = await fetchImpl(`https://api.twitter.com/2/tweets/search/recent?${params.toString()}`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(`Falha na API do X: HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      data?: XTweet[];
      includes?: { users?: XUser[] };
      meta?: { next_token?: string };
    };
    const users = new Map((payload.includes?.users ?? []).map((user) => [user.id, user]));

    for (const tweet of payload.data ?? []) {
      if (seen.has(tweet.id)) continue;
      seen.add(tweet.id);

      const text = tweet.text ?? "";
      if (!looksLikeJob(text)) {
        skipped += 1;
        continue;
      }

      const user = tweet.author_id ? users.get(tweet.author_id) : undefined;
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const title = (lines[0] ?? "").slice(0, 140);
      if (title.length < 3) {
        skipped += 1;
        continue;
      }

      const job: JobInput = {
        title,
        description: text.slice(0, 8000),
        client: user?.name ?? user?.username ?? "",
        source: "x",
        sourceLabel: user?.username ?? "X",
        sourceUrl: `https://x.com/i/status/${tweet.id}`,
        level: extractLevel(text),
        employmentType: extractWorkType(text),
        salary: extractSalary(text) ?? "",
        tools: extractTools(text),
        postedAt: tweet.created_at?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
        externalId: `x-${tweet.id}`,
      };

      jobs.push(job);

      if (options.dryRun) {
        options.onJob?.(job, "dry-run");
        continue;
      }

      const exists = getJobBySourceExternal("x", job.externalId ?? "");
      saveJob(job, { managedBy: "x" });
      if (exists) updatedJobs += 1;
      else newJobs += 1;
      options.onJob?.(job, exists ? "updated" : "new");
    }

    nextToken = payload.meta?.next_token;
    if (jobs.length >= limit) break;
  } while (nextToken);

  return { newJobs, updatedJobs, skipped, jobs, dryRun: Boolean(options.dryRun) };
}