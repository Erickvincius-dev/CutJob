export type Source = "discord" | "youtube" | "ytjobs" | "x" | "linkedin" | "instagram" | "site";

export type Level = "iniciante" | "intermediario" | "avancado" | "qualquer" | "nao-informado";

export type EmploymentType = "remoto" | "hibrido" | "presencial" | "qualquer" | "nao-informado";

export type ManagedBy = "manual" | "ytjobs-site" | "ytjobs-telegram" | "discord" | "x";

export type Job = {
  id: number;
  slug: string;
  title: string;
  description: string;
  client: string | null;
  source: Source;
  sourceLabel: string | null;
  sourceUrl: string;
  externalId: string | null;
  managedBy: ManagedBy;
  level: Level;
  employmentType: EmploymentType;
  salary: string | null;
  tools: string[];
  postedAt: string;
  clicks: number;
  active: number;
  createdAt: string;
};

export type JobFilters = {
  q: string;
  source?: Source;
  level?: Level;
  tool?: string;
  employmentType?: EmploymentType;
  sort: "newest" | "oldest" | "title";
};