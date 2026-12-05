import { z } from "zod";
import { TOOLS } from "./constants";

export const SOURCE_VALUES = ["discord", "youtube", "ytjobs", "x", "linkedin", "instagram", "site"] as const;
export const LEVEL_VALUES = ["iniciante", "intermediario", "avancado", "qualquer", "nao-informado"] as const;
export const WORK_VALUES = ["remoto", "hibrido", "presencial", "qualquer", "nao-informado"] as const;

export const TOOL_IDS = TOOLS.map((tool) => tool.id) as [string, ...string[]];

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const jobInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Informe um título com pelo menos 3 caracteres.")
    .max(140, "O título deve ter no máximo 140 caracteres."),
  description: z
    .string()
    .trim()
    .min(30, "Descreva a vaga com pelo menos 30 caracteres.")
    .max(8000, "A descrição deve ter no máximo 8.000 caracteres."),
  client: z.string().trim().max(120).optional().default(""),
  source: z.enum(SOURCE_VALUES),
  sourceLabel: z.string().trim().max(160).optional().default(""),
  sourceUrl: z
    .string()
    .trim()
    .url("Informe uma URL válida.")
    .refine(isHttpUrl, "A URL precisa começar com http:// ou https://."),
  level: z.enum(LEVEL_VALUES),
  employmentType: z.enum(WORK_VALUES),
  salary: z.string().trim().max(80).optional().default(""),
  tools: z.array(z.enum(TOOL_IDS)).default([]),
  externalId: z.string().trim().max(120).optional(),
  postedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida no formato AAAA-MM-DD.")
    .optional(),
});

export type JobInput = z.infer<typeof jobInputSchema>;

export function fieldErrors(error: z.ZodError) {
  const output: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !output[key]) output[key] = issue.message;
  }
  return output;
}