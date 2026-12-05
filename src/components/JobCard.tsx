import Link from "next/link";
import { ArrowUpRightIcon, ClockIcon, MapPinIcon, WalletIcon } from "./icons";
import { LEVELS, LEVEL_STYLES, SOURCE_STYLES, SOURCES, timeAgo, toolName, WORK_TYPES } from "@/lib/constants";
import type { Job } from "@/lib/types";

export function JobCard({ job }: { job: Job }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition duration-200 hover:-translate-y-0.5 hover:border-lime/30 hover:bg-panel-2">
      <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${SOURCE_STYLES[job.source]}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {SOURCES[job.source].label}
        </span>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${LEVEL_STYLES[job.level]}`}
        >
          {LEVELS[job.level]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-xl font-semibold leading-snug tracking-tight">
          <Link href={`/vaga/${job.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {job.title}
          </Link>
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-zinc-400">{job.description}</p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {job.tools.slice(0, 3).map((tool) => (
            <span
              key={tool}
              className="rounded-md border border-line bg-panel-2 px-2 py-1 text-[11px] font-medium text-zinc-400"
            >
              {toolName(tool)}
            </span>
          ))}
          {job.tools.length > 3 && (
            <span className="rounded-md border border-line px-2 py-1 text-[11px] text-zinc-500">
              +{job.tools.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line/70 pt-3 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" />
              {job.client ?? job.sourceLabel ?? "Vaga aberta"}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="h-3.5 w-3.5" />
              {WORK_TYPES[job.employmentType]}
            </span>
            <span className="inline-flex items-center gap-1">
              <WalletIcon className="h-3.5 w-3.5" />
              {job.salary || "A combinar"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-[11px] text-zinc-600 sm:inline">{timeAgo(job.postedAt)}</span>
            <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition group-hover:border-lime group-hover:bg-lime group-hover:text-black">
              <ArrowUpRightIcon className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}