import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/icons";
import { CopyLink } from "@/components/CopyLink";
import {
  LEVEL_STYLES,
  LEVELS,
  SOURCE_STYLES,
  SOURCES,
  formatDate,
  toolName,
  WORK_TYPES,
} from "@/lib/constants";
import { getJobBySlug } from "@/lib/db";
import type { Job } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) return { title: "Vaga não encontrada" };

  return {
    title: job.title,
    description: job.description.slice(0, 155),
    alternates: { canonical: `/vaga/${job.slug}` },
  };
}

function JsonLd({ job }: { job: Job }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description.replace(/\s+/g, " ").slice(0, 5000),
    datePosted: job.postedAt,
    employmentType: job.employmentType === "qualquer" || job.employmentType === "nao-informado" ? "OTHER" : "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.client ?? "CUTJOB",
    },
    jobLocation:
      job.employmentType === "remoto"
        ? { "@type": "VirtualLocation" }
        : { "@type": "Place", name: job.client ?? "Local a definir" },
    directApplyLink: job.sourceUrl,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line/70 py-3 last:border-0">
      <dt className="shrink-0 text-xs font-semibold uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="text-right text-sm text-zinc-200">{value}</dd>
    </div>
  );
}

export default async function JobPage({ params }: PageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-14">
      <Link
        href="/#vagas"
        className="inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-lime"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Todas as vagas
      </Link>

      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${SOURCE_STYLES[job.source]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {SOURCES[job.source].label}
          </span>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${LEVEL_STYLES[job.level]}`}>
            {LEVELS[job.level]}
          </span>
          <span className="rounded-full border border-line bg-panel px-3 py-1 text-xs text-zinc-400">
            {WORK_TYPES[job.employmentType]}
          </span>
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] md:text-6xl">
          {job.title}
        </h1>

        {job.client && <p className="mt-3 text-lg text-zinc-400">{job.client}</p>}

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500">
          <span>Publicado em {formatDate(job.postedAt)}</span>
          <span aria-hidden="true">•</span>
          <span>há {daysAgo(job.postedAt)} dias</span>
          <span aria-hidden="true">•</span>
          <span>{job.clicks} cliques</span>
          {job.sourceLabel && (
            <>
              <span aria-hidden="true">•</span>
              <span>{job.sourceLabel}</span>
            </>
          )}
        </div>

        <div className="mt-7">
          <a
            href={`/api/go/${job.id}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime px-6 py-4 text-sm font-bold text-black transition hover:bg-lime/90 md:w-auto"
          >
            Ver a vaga original
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600">
            Você será levado para a publicação original. A candidatura é feita no site do recrutador.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="whitespace-pre-line text-[15px] leading-8 text-zinc-300">{job.description}</div>

            {job.tools.length > 0 && (
              <div className="mt-10 border-t border-line pt-8">
                <h2 className="font-display text-xl font-semibold">Ferramentas pedidas</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-line bg-panel px-3 py-2 text-sm font-medium text-zinc-300"
                    >
                      {toolName(tool)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 rounded-2xl border border-line bg-panel p-5">
              <h2 className="font-display text-base font-semibold">Sobre este diretório</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                Esta ficha foi organizada para você decidir rápido. O conteúdo original e as condições da
                vaga pertencem à publicação de origem.
              </p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-2xl border border-line bg-panel p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Informações</p>
              <dl className="mt-2">
                <InfoRow label="Nível" value={LEVELS[job.level]} />
                <InfoRow label="Formato" value={WORK_TYPES[job.employmentType]} />
                <InfoRow label="Remuneração" value={job.salary ?? "A combinar"} />
                <InfoRow label="Publicado" value={formatDate(job.postedAt)} />
                <InfoRow label="Origem" value={SOURCES[job.source].label} />
                {job.externalId && (
                  <InfoRow
                    label="Referência"
                    value={job.externalId.replace(/^ytjobs-/, "")}
                  />
                )}
              </dl>

              <div className="mt-5">
                <CopyLink url={`/vaga/${job.slug}`} />
              </div>

              <div className="mt-5 rounded-xl bg-ink p-4">
                <p className="text-xs font-semibold text-zinc-300">Aviso</p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                  Links de plataformas podem exigir login ou confirmação do recrutador. A CUTJOB não
                  verifica nem avalia as vagas.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <JsonLd job={job} />
    </div>
  );
}

function daysAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(`${iso}T00:00:00`).getTime()) / 86_400_000);
  return diff <= 0 ? 0 : diff;
}