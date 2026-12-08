import fs from "node:fs";
import path from "node:path";
import { isAdmin } from "@/lib/auth";
import { getStats, listAllJobs } from "@/lib/db";
import { missingFieldLabels, jobMissingFields } from "@/lib/job-quality";
import { getSourceOverview } from "@/lib/source-overview";
import { AdminLogin } from "@/components/AdminLogin";
import { ImportJobs } from "@/components/ImportJobs";
import { JobForm } from "@/components/JobForm";
import { OperationPanel } from "@/components/OperationPanel";
import { DeleteButton } from "@/components/DeleteButton";
import { logoutAction, toggleJobAction } from "@/app/actions";
import { LEVELS, SOURCES } from "@/lib/constants";
import Link from "next/link";

const DATA_DIR = path.join(process.cwd(), "data");

function readJson<T>(name: string): T | null {
  const file = path.join(DATA_DIR, name);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

function listBackups() {
  const dir = path.join(DATA_DIR, "backups");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".db"))
    .map((name) => {
      const stat = fs.statSync(path.join(dir, name));
      return { name, size: stat.size, createdAt: stat.mtime.toISOString() };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const formatSourceDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
};

const MANAGED_LABELS: Record<string, string> = {
  manual: "Manual",
  "ytjobs-site": "Site",
  "ytjobs-telegram": "Telegram",
  discord: "Discord",
  x: "X",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-5 py-16">
        <div className="w-full rounded-2xl border border-line bg-panel p-6 md:p-8">
          <AdminLogin />
        </div>
      </div>
    );
  }

  const jobs = listAllJobs();
  const stats = getStats();
  const reviewJobs = jobs.filter((job) => jobMissingFields(job).length > 0);
  const syncStatus = readJson<unknown>("sync-status.json");
  const health = readJson<unknown>("health.json");
  const backups = listBackups();
  const sources = getSourceOverview();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 md:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime">Admin</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Vagas</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line px-3 py-1.5 text-xs text-zinc-400">
            {stats.active} ativas · {stats.total} total
          </span>
          <span className="rounded-full border border-line px-3 py-1.5 text-xs text-zinc-400">
            {stats.clicks} {stats.clicks === 1 ? "clique" : "cliques"}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="h-9 rounded-full border border-line px-3 text-xs font-semibold text-zinc-400 transition hover:border-lime/40 hover:text-white"
            >
              Sair
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.55fr)]">
        <section className="rounded-2xl border border-line bg-panel p-5 md:p-6">
          <h2 className="font-display text-xl font-semibold">Nova vaga</h2>
          <p className="mt-1 text-sm text-zinc-500">
                    Cadastre manualmente. O link original é obrigatório e é onde o visitante será enviado. Para
                    Instagram/LinkedIn, selecione a fonte e use o link original; não há coletor automático nessas
                    plataformas. Para Discord/X, use os comandos ou o painel Fontes.
                  </p>
          <div className="mt-5">
            <JobForm />
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <ImportJobs />
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Resumo</p>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-center">
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Total</dt>
                <dd className="mt-1 font-display text-2xl font-bold">{stats.total}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Ativas</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-lime">{stats.active}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-lime/20 bg-lime/5 p-5">
            <p className="text-sm font-semibold text-lime">Antes de publicar</p>
            <ul className="mt-2 space-y-2 text-xs leading-relaxed text-zinc-400">
              <li>Confira se o link abre para quem não está logado.</li>
              <li>Inclua a ferramenta principal — ela é o filtro mais usado.</li>
              <li>Use a referência da fonte para rastrear a vaga depois.</li>
            </ul>
          </div>
        </aside>
      </div>

      <OperationPanel sync={syncStatus} health={health} backups={backups} reviewCount={reviewJobs.length} />

      {reviewJobs.length > 0 && (
        <section id="revisar" className="mt-6 scroll-mt-24 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/80">Qualidade</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-amber-100">Revisar fichas incompletas</h2>
          <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
            {reviewJobs.length} {reviewJobs.length === 1 ? "vaga" : "vagas"} sem nível, remuneração ou
            ferramentas. Complete no editar; a ficha fica destacada no listado.
          </p>

          <div className="mt-3 divide-y divide-amber-400/10">
            {reviewJobs.slice(0, 20).map((job) => (
              <div
                key={job.id}
                className="flex flex-col gap-1 py-2 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <Link
                  href={`/admin/editar/${job.id}`}
                  className="min-w-0 truncate text-sm text-zinc-200 transition hover:text-lime"
                >
                  {job.title}
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-amber-300">
                  <span>Faltam: {missingFieldLabels(job)}</span>
                  <Link
                    href={`/admin/editar/${job.id}`}
                    className="underline underline-offset-2 transition hover:text-white"
                  >
                    Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {reviewJobs.length > 20 && (
            <p className="mt-2 text-xs text-amber-300/70">
              E mais {reviewJobs.length - 20} no listado completo.
            </p>
          )}
        </section>
      )}

      <section className="mt-6 rounded-2xl border border-line bg-panel p-5 md:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Fontes</p>
            <h2 className="mt-1 font-display text-xl font-semibold">Fontes e ativação</h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Veja o que já está configurado, quantas vagas cada fonte tem e o passo a passo para ativar.
            </p>
          </div>
          <span className="h-fit shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-zinc-400">
            {sources.filter((source) => source.configured).length} de {sources.length} prontas
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {sources.map((source) => {
            const status = source.kind === "manual" ? "Manual" : source.configured ? "Configurado" : "Faltar ativar";
            return (
              <details key={source.source} className="rounded-xl border border-line bg-panel-2 p-3">
                <summary className="flex cursor-pointer items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-200">{source.label}</span>
                  <span
                    className={`shrink-0 text-[11px] font-semibold ${
                      source.kind === "manual"
                        ? "text-amber-300"
                        : source.configured
                          ? "text-lime"
                          : "text-red-300"
                    }`}
                  >
                    {status}
                  </span>
                </summary>
                <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-zinc-400">
                  <p>
                    {source.jobs} vagas · {source.active} ativas
                  </p>
                  {source.lastSync && (
                    <p>
                      Última execução: {formatSourceDate(source.lastSync)}
                      {source.lastExitCode === 1 ? " · falhou" : ""}
                    </p>
                  )}
                  <p>{source.detail}</p>
                  <ul className="ml-4 list-disc space-y-1">
                    {source.instructions.map((instruction) => (
                      <li key={instruction}>{instruction}</li>
                    ))}
                  </ul>
                  {source.requiredEnv.length > 0 && (
                    <p>Variáveis: {source.requiredEnv.join(", ")}</p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">Todas as vagas</h2>
          <p className="text-xs text-zinc-500">{jobs.length} registros</p>
        </div>

        <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-col gap-3 p-4 transition hover:bg-panel-2/50 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/vaga/${job.slug}`}
                    className="truncate font-semibold text-zinc-100 transition hover:text-lime"
                  >
                    {job.title}
                  </Link>
                  {!job.active && (
                    <span className="rounded-full border border-zinc-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Arquivada
                    </span>
                  )}
                  {job.managedBy !== "manual" && (
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      {MANAGED_LABELS[job.managedBy] ?? "Manual"}
                    </span>
                  )}
                  {jobMissingFields(job).length > 0 && (
                    <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Faltam: {missingFieldLabels(job)}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-zinc-500">
                  {job.client ?? "Sem cliente"} · {SOURCES[job.source].label} ·{" "}
                  {LEVELS[job.level]} · {job.postedAt}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/admin/editar/${job.id}`}
                  className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-zinc-400 transition hover:border-lime/40 hover:text-white"
                >
                  Editar
                </Link>
                <form action={toggleJobAction}>
                  <input type="hidden" name="id" value={job.id} />
                  <input type="hidden" name="active" value={job.active ? "0" : "1"} />
                  <button
                    type="submit"
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      job.active
                        ? "border-line text-zinc-400 hover:border-lime/40 hover:text-white"
                        : "border-lime/30 text-lime hover:bg-lime/10"
                    }`}
                  >
                    {job.active ? "Arquivar" : "Reativar"}
                  </button>
                </form>
                <DeleteButton id={job.id} />
              </div>
            </div>
          ))}

          {jobs.length === 0 && (
            <p className="p-6 text-sm text-zinc-500">Nenhuma vaga cadastrada ainda.</p>
          )}
        </div>
      </section>
    </div>
  );
}