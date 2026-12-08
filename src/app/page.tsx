import Link from "next/link";
import { Suspense } from "react";
import { JobCard } from "@/components/JobCard";
import { Filters } from "@/components/Filters";
import { ArrowUpRightIcon, SearchIcon } from "@/components/icons";
import { SOURCES } from "@/lib/constants";
import { LEVEL_VALUES, SOURCE_VALUES, TOOL_IDS, WORK_VALUES } from "@/lib/job-schema";
import { listJobs } from "@/lib/db";
import type { EmploymentType, JobFilters, Level, Source } from "@/lib/types";

export const dynamic = "force-dynamic";

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

function isIn<T extends string>(list: readonly T[], value: string | undefined) {
  if (!value) return undefined;
  return (list as readonly string[]).includes(value) ? (value as T) : undefined;
}

const SOURCE_NOTES: Record<Source, string> = {
  discord: "Servidores e canais de comunidade onde recrutadores e estúdios publicam oportunidades.",
  youtube: "Canais e vídeos que divulgam vagas com links de candidatura na descrição.",
  ytjobs: "Oportunidades do YT Jobs vindas do canal Telegram e da listagem do site.",
  x: "Posts recados por agências, recrutadores e profissionais do setor.",
  linkedin: "Vagas publicadas por marcas, agências e recrutadores do mercado.",
  instagram: "Estúdios e perfis que abrem processos pelo direct ou no link da bio.",
  site: "Portais, sites de agências e listas comunitárias de trabalho.",
};

const QUICK_SEARCHES = ["Premiere Pro", "After Effects", "Editor iniciante", "Remoto"];

const SOURCE_KIND: Record<Source, string> = {
  discord: "Bot / coleta",
  youtube: "API oficial",
  ytjobs: "Telegram + site",
  x: "API oficial",
  linkedin: "Coleta manual",
  instagram: "Coleta manual",
  site: "Portais e listas",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const source = isIn(SOURCE_VALUES, one(sp.source));
  const level = isIn(LEVEL_VALUES, one(sp.level));
  const employmentType = isIn(WORK_VALUES, one(sp.employmentType));
  const tool = one(sp.tool);
  const sortValue = one(sp.sort);
  const sort = sortValue === "oldest" || sortValue === "title" ? sortValue : "newest";

  const filters: JobFilters = {
    q,
    source,
    level,
    tool: tool && TOOL_IDS.includes(tool) ? tool : undefined,
    employmentType,
    sort: sort as JobFilters["sort"],
  };

  const limit = Math.min(Math.max(Number(one(sp.limite)) || 300, 1), 1000);
  const offset = Math.max(Number(one(sp.offset)) || 0, 0);

  const { jobs, total } = listJobs(filters, { limit, offset });
  const hasMore = offset + jobs.length < total;

  const nextParams = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (Array.isArray(value)) {
      for (const item of value) nextParams.append(key, item);
    } else if (value !== undefined) {
      nextParams.set(key, value);
    }
  }
  nextParams.set("limite", String(limit));
  nextParams.set("offset", String(offset + jobs.length));

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(217,255,69,0.10),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

        <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 md:pb-16 md:pt-24">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              {total} {total === 1 ? "vaga aberta" : "vagas abertas"} agora
            </span>

            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.94] tracking-[-0.035em] md:text-7xl">
              Encontre o
              <br />
              próximo{" "}
              <span className="relative whitespace-nowrap text-lime">
                corte
                <svg
                  className="absolute -bottom-1 left-0 h-3 w-full text-lime/40"
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 8c40-6 80-7 120-4s74 3 96-2" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 md:text-lg">
              Vagas de edição de vídeo reunidas de comunidades, canais e recrutadores. Filtre por nível,
              ferramenta e formato — e vá direto para a publicação original.
            </p>

            <form
              action="/"
              method="get"
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-line bg-panel p-2 shadow-2xl shadow-black/50 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5">
                <SearchIcon className="h-5 w-5 shrink-0 text-zinc-500" />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Busque por “editor Premiere”, “After Effects”, “DaVinci”..."
                  className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                  aria-label="Buscar vagas"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-lime px-5 text-sm font-bold text-black transition hover:bg-lime/90"
              >
                Buscar vagas
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span>Mais buscadas:</span>
              {QUICK_SEARCHES.map((item) => (
                <Link
                  key={item}
                  href={`/?q=${encodeURIComponent(item)}`}
                  className="rounded-full border border-line px-2.5 py-1 text-zinc-400 transition hover:border-lime/30 hover:text-lime"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="vagas" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-16">
        <div className="flex flex-col gap-4 border-y border-line py-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Resultados</p>
            <p className="mt-1 text-sm text-zinc-400">
              <strong className="text-white">{total}</strong> {total === 1 ? "vaga encontrada" : "vagas encontradas"}
              {q && (
                <>
                  {" "}
                  para <span className="text-lime">“{q}”</span>
                </>
              )}
            </p>
          </div>
          <Suspense fallback={<div className="h-10 w-full lg:w-[560px]" />}>
            <Filters />
          </Suspense>
        </div>

        {jobs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-line px-6 py-16 text-center">
            <p className="font-display text-xl font-semibold">Nenhuma vaga encontrada</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
              Tente outra busca ou remova alguns filtros. Se você sabe de uma vaga, o cadastro no painel
              leva menos de um minuto.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/"
                className="rounded-xl bg-lime px-4 py-2.5 text-sm font-bold text-black"
              >
                Limpar filtros
              </Link>
              <Link
                href="/admin"
                className="rounded-xl border border-line px-4 py-2.5 text-sm text-zinc-300 transition hover:border-lime/40 hover:text-white"
              >
                Enviar uma vaga
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center gap-3">
              <p className="text-xs text-zinc-500">
                Mostrando {offset + jobs.length} de {total} {total === 1 ? "vaga" : "vagas"}
              </p>
              {hasMore ? (
                <Link
                  href={`/?${nextParams.toString()}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-panel px-5 text-sm font-semibold text-zinc-200 transition hover:border-lime/40 hover:text-white"
                >
                  Ver mais
                </Link>
              ) : (
                <p className="text-xs text-zinc-600">Fim da listagem.</p>
              )}
            </div>
          </>
        )}
      </section>

      <section id="como-funciona" className="scroll-mt-24 border-t border-line bg-panel/40">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime">Como funciona</p>
          <h2 className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
            Do post original à sua candidatura.
          </h2>

          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Coleta",
                text: "Vagas são organizadas a partir de fontes e comunidades do setor, sempre com o link da publicação original.",
              },
              {
                step: "02",
                title: "Ficha organizada",
                text: "Cada vaga mostra descrição, nível, formato, remuneração quando informada e as ferramentas que o cliente pede.",
              },
              {
                step: "03",
                title: "Conexão direta",
                text: "Um clique leva para a plataforma onde a vaga foi postada. A candidatura é feita ali, com o recrutador.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-line bg-ink p-5">
                <span className="font-display text-xs font-bold tracking-[0.2em] text-lime">{item.step}</span>
                <h3 className="mt-4 font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="fontes" className="scroll-mt-24 border-t border-line">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-20">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime">Fontes</p>
              <h2 className="mt-2 max-w-2xl font-display text-3xl font-bold tracking-tight md:text-4xl">
                Onde as oportunidades aparecem.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-zinc-500">
              A integração com cada plataforma segue as regras e as APIs oficiais. Por enquanto, o cadastro
              manual garante que nenhuma vaga fique sem ficha.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(SOURCES) as Source[]).map((source) => (
              <div key={source} className="rounded-2xl border border-line bg-panel p-4">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-semibold">{SOURCES[source].label}</p>
                  <span className="h-2 w-2 rounded-full bg-lime/60" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-500">{SOURCE_NOTES[source]}</p>
                <p className="mt-3 text-[11px] uppercase tracking-wider text-zinc-600">
                  {SOURCE_KIND[source]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}