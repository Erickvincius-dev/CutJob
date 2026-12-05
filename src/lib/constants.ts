export const SOURCES = {
  discord: { label: "Discord" },
  youtube: { label: "YouTube" },
  ytjobs: { label: "YT Jobs" },
  x: { label: "X" },
  linkedin: { label: "LinkedIn" },
  instagram: { label: "Instagram" },
  site: { label: "Site / Outro" },
} as const;

export const LEVELS = {
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
  qualquer: "Qualquer nível",
  "nao-informado": "Não informado",
} as const;

export const WORK_TYPES = {
  remoto: "Remoto",
  hibrido: "Híbrido",
  presencial: "Presencial",
  qualquer: "Combinado",
  "nao-informado": "Não informado",
} as const;

export const TOOLS = [
  { id: "premiere-pro", name: "Premiere Pro" },
  { id: "after-effects", name: "After Effects" },
  { id: "davinci-resolve", name: "DaVinci Resolve" },
  { id: "final-cut-pro", name: "Final Cut Pro" },
  { id: "capcut", name: "CapCut" },
  { id: "motion", name: "Motion" },
  { id: "fusion", name: "Fusion" },
  { id: "blender", name: "Blender" },
  { id: "audition", name: "Audition" },
  { id: "photoshop", name: "Photoshop" },
  { id: "illustrator", name: "Illustrator" },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

export const SOURCE_STYLES: Record<string, string> = {
  discord: "border-[#5865F2]/35 bg-[#5865F2]/15 text-[#b9c1ff]",
  youtube: "border-red-500/30 bg-red-500/10 text-red-300",
  ytjobs: "border-sky-400/30 bg-sky-500/10 text-sky-300",
  x: "border-white/15 bg-white/5 text-zinc-300",
  linkedin: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  instagram: "border-pink-500/30 bg-pink-500/10 text-pink-300",
  site: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
};

export const LEVEL_STYLES: Record<string, string> = {
  iniciante: "border-blue-400/30 bg-blue-400/10 text-blue-300",
  intermediario: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  avancado: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-300",
  qualquer: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  "nao-informado": "border-zinc-500/30 bg-zinc-500/10 text-zinc-400",
};

const toolMap = new Map<string, string>(TOOLS.map((tool) => [tool.id, tool.name] as const));

export function toolName(id: string) {
  return toolMap.get(id) ?? id;
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00`));
}

export function timeAgo(iso: string) {
  const then = new Date(`${iso}T00:00:00`).getTime();
  const diff = Math.floor((Date.now() - then) / 86_400_000);
  if (diff <= 0) return "Hoje";
  if (diff === 1) return "Ontem";
  if (diff < 7) return `Há ${diff} dias`;
  if (diff < 30) return `Há ${Math.floor(diff / 7)} semanas`;
  if (diff < 365) return `Há ${Math.floor(diff / 30)} meses`;
  return `Há ${Math.floor(diff / 365)} anos`;
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}