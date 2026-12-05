"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions";

export function AdminLogin() {
  const [state, action, pending] = useActionState(loginAction, { ok: false, error: "" });

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Acesso restrito</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">Painel</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
        Entre com a senha do administrador para cadastrar e organizar vagas.
      </p>

      {state.error && (
        <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          {state.error}
        </div>
      )}

      <form action={action} className="mt-5 space-y-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-zinc-400">Senha</span>
          <input
            type="password"
            name="password"
            required
            autoFocus
            autoComplete="current-password"
            className="h-11 w-full rounded-xl border border-line bg-panel-2 px-3 text-sm text-zinc-100 outline-none transition focus:border-lime/50 focus:ring-2 focus:ring-lime/20"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-xl bg-lime text-sm font-bold text-black transition hover:bg-lime/90 disabled:opacity-60"
        >
          {pending ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}