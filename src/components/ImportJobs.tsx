"use client";

import { useActionState } from "react";
import { importJobsAction, type ImportState } from "@/app/actions";

export function ImportJobs() {
  const [state, formAction, pending] = useActionState<ImportState, FormData>(importJobsAction, {
    ok: false,
    imported: 0,
    total: 0,
    errors: [],
  });

  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Importação</p>
      <h3 className="mt-1 font-display text-lg font-semibold">Importar JSON</h3>
      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
        Envie um arquivo com um array de vagas ou um objeto com a chave <span className="text-zinc-300">jobs</span>. A
        importação valida cada item e reporta os erros sem parar no primeiro.
      </p>

      <form action={formAction} className="mt-3 space-y-2">
        <input
          type="file"
          name="file"
          accept="application/json,.json"
          required
          className="block w-full text-xs text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-lime file:px-3 file:py-2 file:text-xs file:font-bold file:text-black"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-lime px-4 text-xs font-bold text-black transition hover:bg-lime/90 disabled:opacity-60"
        >
          {pending ? "Importando..." : "Importar vagas"}
        </button>
      </form>

      {state.error && <p className="mt-2 text-xs text-red-300">{state.error}</p>}
      {state.ok && (
        <p className="mt-2 text-xs text-lime">
          Importadas {state.imported} de {state.total} vagas.
        </p>
      )}
      {state.imported > 0 && !state.ok && !state.error && (
        <p className="mt-2 text-xs text-amber-300">
          Importadas {state.imported} de {state.total} vagas; {state.errors.length} item(ns) com erro.
        </p>
      )}
      {state.errors.length > 0 && (
        <ul className="mt-2 max-h-40 space-y-1 overflow-auto text-[11px] leading-relaxed text-red-300">
          {state.errors.slice(0, 20).map((error, index) => (
            <li key={index}>{error}</li>
          ))}
          {state.errors.length > 20 && <li>... e mais {state.errors.length - 20} erro(s).</li>}
        </ul>
      )}
    </div>
  );
}