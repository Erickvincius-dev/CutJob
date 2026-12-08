import fs from "node:fs";
import path from "node:path";
import { importJobsFromUnknown } from "../src/lib/import-jobs";

const file = process.argv[2] ?? "data/jobs.json";

if (!fs.existsSync(file)) {
  console.error(`Arquivo não encontrado: ${file}`);
  console.error("Uso: npm run import -- data/jobs.json");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
const result = importJobsFromUnknown(raw, `import-${path.basename(file, ".json")}`);

console.log(`Importadas ${result.imported} de ${result.total} vagas.`);

if (result.errors.length > 0) {
  console.error("\nErros:");
  for (const error of result.errors) console.error(` - ${error}`);
  process.exitCode = 1;
}