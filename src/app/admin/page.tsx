import { isAdmin } from "@/lib/auth";
import { getStats, listAllJobs } from "@/lib/db";
import { AdminLogin } from "@/components/AdminLogin";
import { JobForm } from "@/components/JobForm";
import { DeleteButton } from "@/components/DeleteButton";
import { logoutAction, toggleJobAction } from "@/app/actions";
import { LEVELS, SOURCES } from "@/lib/constants";
import Link from "next/link";

const MANAGED_LABELS: Record<string, string> = {
  manual: "Manual",
  "ytjobs-site": "Site",
  "ytjobs-telegram": "Telegram",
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
            Cadastre manualmente. O link original é obrigatório e é onde o visitante será enviado.
          </p>
          <div className="mt-5">
            <JobForm />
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