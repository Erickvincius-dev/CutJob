import fs from "node:fs";
import path from "node:path";
import { resetJobs, saveJob } from "../src/lib/db";
import type { JobInput } from "../src/lib/job-schema";

type DemoJob = Omit<JobInput, "externalId"> & { id?: string };

const file = path.join(process.cwd(), "data/demo-jobs.json");

if (!process.argv.includes("--demo")) {
  resetJobs();
  console.log("Banco limpo. Para carregar as demonstrações: npm run seed:demo");
  process.exit(0);
}

const raw = JSON.parse(fs.readFileSync(file, "utf8")) as DemoJob[];

if (process.argv.includes("--reset")) resetJobs();

for (const [index, job] of raw.entries()) {
  saveJob({
    ...job,
    externalId: `demo-${job.id ?? index + 1}`,
  });
}

console.log(`${raw.length} vagas de demonstração salvas em data/cutjob.db.`);