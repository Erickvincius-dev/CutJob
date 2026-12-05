import fs from "node:fs";
import path from "node:path";
import { saveJob } from "../src/lib/db";
import { jobInputSchema } from "../src/lib/job-schema";

const file = process.argv[2] ?? "data/jobs.json";

if (!fs.existsSync(file)) {
  console.error(`Arquivo não encontrado: ${file}`);
  console.error("Uso: npm run import -- data/jobs.json");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
const items = Array.isArray(raw) ? raw : (raw as { jobs?: unknown }).jobs;

if (!Array.isArray(items)) {
  console.error("O JSON precisa ser um array de vagas ou um objeto com a chave 'jobs'.");
  process.exit(1);
}

const prefix = `import-${path.basename(file, ".json")}`;
let ok = 0;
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
  ok += 1;
});

console.log(`Importadas ${ok} de ${items.length} vagas.`);

if (errors.length > 0) {
  console.error("\nErros:");
  for (const error of errors) console.error(` - ${error}`);
  process.exitCode = 1;
}