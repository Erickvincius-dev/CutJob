import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getJobById } from "@/lib/db";
import { updateJobAction } from "@/app/actions";
import { JobForm } from "@/components/JobForm";

export const dynamic = "force-dynamic";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");

  const { id } = await params;
  const job = getJobById(Number(id));
  if (!job) notFound();

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 md:py-14">
      <Link href="/admin" className="text-sm text-zinc-500 transition hover:text-lime">
        ← Voltar ao painel
      </Link>

      <div className="mt-5 rounded-2xl border border-line bg-panel p-5 md:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-lime">Editar</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Editar vaga</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Ajuste os campos e salve. A origem e o identificador externo permanecem os mesmos.
        </p>

        <div className="mt-5">
          <JobForm
            job={job}
            action={updateJobAction}
            submitLabel="Salvar alterações"
            successMessage="Alterações salvas."
            resetOnSuccess={false}
          />
        </div>
      </div>
    </div>
  );
}