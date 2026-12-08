import type { Job, Level } from "./types";

export type MissingField = "level" | "salary" | "tools";

export type JobQualityFields = {
  level: Level;
  salary: string | null;
  tools: string[];
};

export const MISSING_FIELD_LABELS: Record<MissingField, string> = {
  level: "nível",
  salary: "remuneração",
  tools: "ferramentas",
};

export function jobMissingFields(job: JobQualityFields): MissingField[] {
  const missing: MissingField[] = [];

  if (job.level === "nao-informado") missing.push("level");
  if (!job.salary?.trim()) missing.push("salary");
  if (job.tools.length === 0) missing.push("tools");

  return missing;
}

export function missingFieldLabels(job: JobQualityFields): string {
  return jobMissingFields(job)
    .map((field) => MISSING_FIELD_LABELS[field])
    .join(", ");
}