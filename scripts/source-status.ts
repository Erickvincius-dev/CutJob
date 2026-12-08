import { loadEnv } from "./load-env";
import { getSourceOverview } from "../src/lib/source-overview";

loadEnv();

const sources = getSourceOverview();
const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
};

console.log("Fontes CUTJOB");
console.log("============");

for (const source of sources) {
  const status = source.kind === "manual" ? "manual" : source.configured ? "configurado" : "NAO configurado";
  console.log(`\n[${source.label}] ${status} | ${source.jobs} vagas (${source.active} ativas)`);
  console.log(`  ${source.detail}`);

  if (source.lastSync) {
    console.log(
      `  última execução: ${formatDate(source.lastSync)}${
        source.lastExitCode === 1 ? " · falhou" : ""
      }`,
    );
  }

  console.log("  Como ativar / usar:");
  for (const instruction of source.instructions) {
    console.log(`   - ${instruction}`);
  }
  if (source.requiredEnv.length > 0) {
    console.log(`  Variáveis: ${source.requiredEnv.join(", ")}`);
  }
}