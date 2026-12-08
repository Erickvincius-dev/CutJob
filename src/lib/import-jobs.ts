import { saveJob } from "./db";
import { jobInputSchema } from "./job-schema";

export type ImportResult = {
  imported: number;
  total: number;
  errors: string[];
};

export function importJobsFromUnknown(raw: unknown, prefix: string): ImportResult {
  const items = Array.isArray(raw) ? raw : (raw as { jobs?: unknown }).jobs;

  if (!Array.isArray(items)) {
    return {
      imported: 0,
      total: 0,
      errors: ["O JSON precisa ser um array de vagas ou um objeto com a chave 'jobs'."],
    };
  }

  let imported = 0;
  const errors: string[] = [];

  items.forEach((item, index) => {
    const parsed = jobInputSchema.safeParse({
      ...(item as Record<string, unknown>),
      externalId: (item as { externalId?: string }).externalId ?? `${prefix}-${index + 1}`,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      errors.push(`${index + 1}: ${issue.path.join(".") || "item"} — ${issue.message}`);
      return;
    }

    saveJob(parsed.data);
    imported += 1;
  });

  return { imported, total: items.length, errors };
}