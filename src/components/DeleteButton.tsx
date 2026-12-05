"use client";

import { deleteJobAction } from "@/app/actions";

export function DeleteButton({ id }: { id: number }) {
  return (
    <form
      action={deleteJobAction}
      onSubmit={(event) => {
        if (!window.confirm("Excluir esta vaga definitivamente?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
      >
        Excluir
      </button>
    </form>
  );
}