import { getJobBySourceExternal, saveJob } from "../db";
import type { JobInput } from "../job-schema";
import { extractLevel, extractSalary, extractTools, extractWorkType, looksLikeJob } from "./youtube";

const API = "https://discord.com/api/v10";

type DiscordMessage = {
  id: string;
  channel_id?: string;
  guild_id?: string;
  content?: string;
  timestamp?: string;
  jump_url?: string;
  author?: { bot?: boolean };
};

type DiscordChannel = {
  id: string;
  name?: string;
  guild_id?: string;
};

type DiscordGuild = {
  id: string;
  name?: string;
};

export type DiscordSyncOptions = {
  botToken: string;
  channelId: string;
  limit?: number;
  dryRun?: boolean;
  fetchImpl?: typeof fetch;
  onJob?: (job: JobInput, status: "new" | "updated" | "dry-run") => void;
};

export type DiscordSyncResult = {
  newJobs: number;
  updatedJobs: number;
  skipped: number;
  jobs: JobInput[];
  dryRun: boolean;
};

function authHeaders(token: string) {
  return {
    authorization: `Bot ${token}`,
    accept: "application/json",
  };
}

function normalizeDiscordMessage(
  message: DiscordMessage,
  context: { channelName: string; guildName: string | null; channelId: string },
): JobInput | null {
  const content = (message.content ?? "").trim();
  if (!content || !looksLikeJob(content)) return null;

  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title = (lines[0] ?? "")
    .replace(/^#{1,6}\s*/, "")
    .replace(/^[-*•]\s*/, "")
    .slice(0, 140);
  if (title.length < 3) return null;

  const sourceUrl =
    message.jump_url ??
    `https://discord.com/channels/${message.guild_id ?? context.channelId}/${message.channel_id ?? context.channelId}/${message.id}`;
  const postedAt = message.timestamp?.slice(0, 10) ?? new Date().toISOString().slice(0, 10);

  return {
    title,
    description: content.slice(0, 8000),
    client: context.guildName ?? "",
    source: "discord",
    sourceLabel: context.channelName,
    sourceUrl,
    level: extractLevel(content),
    employmentType: extractWorkType(content),
    salary: extractSalary(content) ?? "",
    tools: extractTools(content),
    postedAt,
    externalId: `discord-${message.id}`,
  };
}

export async function runDiscordSync(options: DiscordSyncOptions): Promise<DiscordSyncResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const limit = Math.min(100, Math.max(1, options.limit ?? 50));
  const channelResponse = await fetchImpl(`${API}/channels/${encodeURIComponent(options.channelId)}`, {
    headers: authHeaders(options.botToken),
  });

  if (!channelResponse.ok) {
    throw new Error(`Falha ao ler o canal do Discord: HTTP ${channelResponse.status}.`);
  }

  const channel = (await channelResponse.json()) as DiscordChannel;
  let guildName: string | null = null;

  if (channel.guild_id) {
    const guildResponse = await fetchImpl(`${API}/guilds/${encodeURIComponent(channel.guild_id)}`, {
      headers: authHeaders(options.botToken),
    });
    if (guildResponse.ok) {
      const guild = (await guildResponse.json()) as DiscordGuild;
      guildName = guild.name ?? null;
    }
  }

  const messagesResponse = await fetchImpl(
    `${API}/channels/${encodeURIComponent(options.channelId)}/messages?limit=${limit}`,
    { headers: authHeaders(options.botToken) },
  );

  if (!messagesResponse.ok) {
    throw new Error(`Falha ao ler as mensagens do Discord: HTTP ${messagesResponse.status}.`);
  }

  const messages = (await messagesResponse.json()) as DiscordMessage[];
  let newJobs = 0;
  let updatedJobs = 0;
  let skipped = 0;
  const jobs: JobInput[] = [];

  for (const message of messages) {
    if (message.author?.bot) {
      skipped += 1;
      continue;
    }

    const job = normalizeDiscordMessage(message, {
      channelName: channel.name ?? options.channelId,
      guildName,
      channelId: options.channelId,
    });

    if (!job) {
      skipped += 1;
      continue;
    }

    jobs.push(job);

    if (options.dryRun) {
      options.onJob?.(job, "dry-run");
      continue;
    }

    const exists = getJobBySourceExternal("discord", job.externalId ?? "");
    saveJob(job, { managedBy: "discord" });
    if (exists) updatedJobs += 1;
    else newJobs += 1;
    options.onJob?.(job, exists ? "updated" : "new");
  }

  return { newJobs, updatedJobs, skipped, jobs, dryRun: Boolean(options.dryRun) };
}