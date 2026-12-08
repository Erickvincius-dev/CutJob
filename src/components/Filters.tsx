"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LEVELS, SOURCES, TOOLS, WORK_TYPES } from "@/lib/constants";

export function Filters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const selectedTools = sp.getAll("tool");

  const hasFilters =
    Boolean(sp.get("source") || sp.get("level") || sp.get("employmentType") || sp.get("sort") || sp.get("q")) ||
    selectedTools.length > 0;

  function update(patch: Record<string, string | string[] | null>) {
    const params = new URLSearchParams(sp.toString());
    params.delete("limite");
    params.delete("offset");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) params.delete(key);
      else if (Array.isArray(value)) {
        params.delete(key);
        for (const item of value) params.append(key, item);
      } else {
        params.set(key, value);
      }
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Fonte</span>
        <select
          value={sp.get("source") ?? ""}
          onChange={(event) => update({ source: event.target.value || null })}
          className="h-10 min-w-[140px] rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-200 outline-none transition focus:border-lime/50"
        >
          <option value="">Todas as fontes</option>
          {Object.entries(SOURCES).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Nível</span>
        <select
          value={sp.get("level") ?? ""}
          onChange={(event) => update({ level: event.target.value || null })}
          className="h-10 min-w-[150px] rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-200 outline-none transition focus:border-lime/50"
        >
          <option value="">Qualquer nível</option>
          {Object.entries(LEVELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Formato</span>
        <select
          value={sp.get("employmentType") ?? ""}
          onChange={(event) => update({ employmentType: event.target.value || null })}
          className="h-10 min-w-[150px] rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-200 outline-none transition focus:border-lime/50"
        >
          <option value="">Qualquer formato</option>
          {Object.entries(WORK_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Ordenar</span>
        <select
          value={sp.get("sort") ?? "newest"}
          onChange={(event) => update({ sort: event.target.value || null })}
          className="h-10 rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-200 outline-none transition focus:border-lime/50"
        >
          <option value="newest">Mais recentes</option>
          <option value="oldest">Mais antigas</option>
          <option value="title">Título A–Z</option>
        </select>
      </label>

      <details className="relative">
        <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-200 transition hover:border-lime/30">
          Ferramentas
          {selectedTools.length > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-lime text-[10px] font-bold text-black">
              {selectedTools.length}
            </span>
          )}
          <span className="text-zinc-500">▾</span>
        </summary>
        <div className="absolute left-0 z-30 mt-2 w-72 rounded-xl border border-line bg-panel p-2 shadow-2xl shadow-black/60 sm:right-0">
          {TOOLS.map((tool) => {
            const checked = selectedTools.includes(tool.id);
            return (
              <label
                key={tool.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-zinc-300 transition hover:bg-panel-2"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-lime"
                  checked={checked}
                  onChange={() =>
                    update({
                      tool: checked
                        ? selectedTools.filter((id) => id !== tool.id)
                        : [...selectedTools, tool.id],
                    })
                  }
                />
                {tool.name}
              </label>
            );
          })}
        </div>
      </details>

      {hasFilters && (
        <Link
          href="/"
          className="mb-0.5 h-10 inline-flex items-center rounded-xl border border-line px-3 text-sm text-zinc-400 transition hover:border-lime/30 hover:text-white"
        >
          Limpar
        </Link>
      )}
    </div>
  );
}