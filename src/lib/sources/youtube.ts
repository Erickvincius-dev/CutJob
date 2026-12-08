import type { JobInput } from "../job-schema";
import type { EmploymentType, Level } from "../types";

type YouTubeItem = {
  id?: { videoId?: string } | string;
  snippet?: {
    title?: string;
    description?: string;
    channelTitle?: string;
    publishedAt?: string;
  };
};

const TOOL_KEYWORDS: Record<string, string[]> = {
  "premiere-pro": ["premiere"],
  "after-effects": ["after effects", "aftereffects"],
  "davinci-resolve": ["davinci"],
  "final-cut-pro": ["final cut", "fcpx"],
  capcut: ["capcut"],
  motion: ["adobe motion", "apple motion"],
  fusion: ["fusion compositor", "fusion"],
  blender: ["blender"],
  audition: ["adobe audition", "audition"],
  photoshop: ["photoshop"],
  illustrator: ["illustrator"],
};

const JOB_PATTERN =
  /(vaga|vagas|contrat|contratar|hiring|job|jobs|freelance|free lance|processo seletivo|oportunidade)/i;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": "\"",
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
};

function decodeEntities(value: string): string {
  return value.replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? entity);
}

export function extractTools(text: string): string[] {
  const value = text.toLowerCase();
  return Object.keys(TOOL_KEYWORDS).filter((tool) =>
    TOOL_KEYWORDS[tool].some((keyword) => value.includes(keyword)),
  );
}

export function extractLevel(text: string): Level {
  if (/(iniciante|junior|júnior|entry[\s-]?level|beginner)/i.test(text)) return "iniciante";
  if (/(sênior|senior|avançado|avancado|advanced|\blead\b)/i.test(text)) return "avancado";
  if (/(intermediário|intermediario|pleno|intermediate)/i.test(text)) return "intermediario";
  if (/(qualquer nível|qualquer nivel|any[\s-]?level)/i.test(text)) return "qualquer";
  return "nao-informado";
}

export function extractWorkType(text: string): EmploymentType {
  if (/(hibrido|híbrido|hybrid)/i.test(text)) return "hibrido";
  if (
    /(100%\s*remoto|totalmente remoto|fully remote|home office|remoto|remotely)/i.test(text)
  ) {
    return "remoto";
  }
  if (/(presencial|on[-\s]?site|in office)/i.test(text)) return "presencial";
  return "nao-informado";
}

export function extractSalary(text: string): string | null {
  const match = text.match(
    /(?:R\$\s?\d[\d.,]*(?:\s*[-–—]\s*\d[\d.,]*)?(?:\s*(?:por\s*mês|por\s*month|mensal|month|mes|mês))?)/i,
  );
  return match ? match[0].replace(/\s+/g, " ").trim().slice(0, 80) : null;
}

export function looksLikeJob(text: string) {
  return JOB_PATTERN.test(text);
}

export function normalizeYouTubeItem(item: YouTubeItem): JobInput | null {
  const videoId =
    typeof item.id === "string" ? item.id : item.id?.videoId?.trim() || "";
  const snippet = item.snippet;
  if (!videoId || !snippet) return null;

  const title = decodeEntities((snippet.title ?? "").replace(/\s+/g, " ")).trim();
  const description = decodeEntities((snippet.description ?? "").replace(/\r\n/g, "\n")).trim();
  if (title.length < 3 || description.length < 30) return null;
  if (!looksLikeJob(`${title}\n${description}`)) return null;

  const publishedAt = snippet.publishedAt?.slice(0, 10);
  if (!publishedAt || !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) return null;

  return {
    title: title.slice(0, 140),
    description: description.slice(0, 8000),
    client: "",
    source: "youtube",
    sourceLabel: decodeEntities(snippet.channelTitle?.trim() || "YouTube"),
    sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
    level: extractLevel(description),
    employmentType: extractWorkType(description),
    salary: extractSalary(description) ?? "",
    tools: extractTools(`${title}\n${description}`),
    postedAt: publishedAt,
    externalId: videoId,
  };
}

export type { YouTubeItem };