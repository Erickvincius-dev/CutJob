"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createJobAction, type FormState } from "@/app/actions";
import { LEVELS, SOURCES, TOOLS, WORK_TYPES } from "@/lib/constants";
import { MISSING_FIELD_LABELS, jobMissingFields } from "@/lib/job-quality";
import type { Job } from "@/lib/types";

const now = new Date();
const TODAY = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

const inputClass = (hasError?: string) =>
  `h-11 w-full rounded-xl border bg-panel-2 px-3 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:ring-2 focus:ring-lime/20 ${
    hasError ? "border-red-500/50" : "border-line focus:border-lime/50"
  }`;

function Field({
  label,
  error,
  warning,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  warning?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-semibold text-zinc-400">{label}</span>
      {children}
      {warning && <span className="text-xs text-amber-300">{warning}</span>}
      {error && <span className="text-xs text-red-400">{error}</span>}
    </label>
  );
}

type JobAction = (prev: FormState, formData: FormData) => Promise<FormState>;

type JobFormProps = {
  job?: Job;
  action?: JobAction;
  submitLabel?: string;
  successMessage?: string;
  resetOnSuccess?: boolean;
};

export function JobForm({
  job,
  action = createJobAction,
  submitLabel = "Publicar vaga",
  successMessage = "Vaga salva com sucesso. Ela já aparece no site.",
  resetOnSuccess = true,
}: JobFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { ok: false });
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const missing = job ? jobMissingFields(job) : [];
  const missingLabel = missing.map((field) => MISSING_FIELD_LABELS[field]).join(", ");

  useEffect(() => {
    if (state.ok) {
      if (resetOnSuccess) formRef.current?.reset();
      router.refresh();
    }
  }, [state.ok, resetOnSuccess, router]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {job && <input type="hidden" name="id" value={job.id} />}

      {state.error && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          {state.error}
        </div>
      )}
      {state.ok && (
        <div className="rounded-xl border border-lime/25 bg-lime/5 px-3 py-2.5 text-sm text-lime">
          {successMessage}
        </div>
      )}
      {job && missing.length > 0 && (
        <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-sm text-amber-200">
          Esta ficha está incompleta: <strong className="font-semibold">{missingLabel}</strong>. Complete
          antes de publicar.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título" error={state.fieldErrors?.title} className="sm:col-span-2">
          <input
            name="title"
            required
            maxLength={140}
            defaultValue={job?.title ?? ""}
            placeholder="Ex.: Editor de vídeo para canal de tecnologia"
            className={inputClass(state.fieldErrors?.title)}
          />
        </Field>

        <Field label="Cliente / empresa" className="sm:col-span-2">
          <input
            name="client"
            maxLength={120}
            defaultValue={job?.client ?? ""}
            placeholder="Opcional. Ex.: Nova Pixel"
            className={inputClass()}
          />
        </Field>

        {job ? (
          <input type="hidden" name="source" value={job.source} />
        ) : (
          <Field label="Fonte original">
            <select name="source" className={inputClass()} defaultValue="discord">
              {Object.entries(SOURCES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Referência da fonte">
          <input
            name="sourceLabel"
            maxLength={160}
            defaultValue={job?.sourceLabel ?? ""}
            placeholder="Ex.: Servidor X • #vagas"
            className={inputClass()}
          />
        </Field>

        <Field label="Link da publicação" error={state.fieldErrors?.sourceUrl} className="sm:col-span-2">
          <input
            name="sourceUrl"
            type="url"
            required
            defaultValue={job?.sourceUrl ?? ""}
            placeholder="https://..."
            className={inputClass(state.fieldErrors?.sourceUrl)}
          />
        </Field>

        <Field label="Nível" warning={job?.level === "nao-informado" ? "Nível não informado. Escolha uma opção para completar." : undefined}>
          <select name="level" className={inputClass()} defaultValue={job?.level ?? "intermediario"}>
            {Object.entries(LEVELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Formato">
          <select
            name="employmentType"
            className={inputClass()}
            defaultValue={job?.employmentType ?? "remoto"}
          >
            {Object.entries(WORK_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Remuneração"
          warning={job && !job.salary?.trim() ? "Faltou informar. A ficha fica marcada como incompleta." : undefined}
        >
          <input
            name="salary"
            maxLength={80}
            defaultValue={job?.salary ?? ""}
            placeholder="Opcional. Ex.: R$ 3.000/mês"
            className={inputClass()}
          />
        </Field>

        <Field label="Publicado em">
          <input
            name="postedAt"
            type="date"
            required
            defaultValue={job?.postedAt ?? TODAY}
            className={inputClass()}
          />
        </Field>

        <Field label="Descrição da vaga" error={state.fieldErrors?.description} className="sm:col-span-2">
          <textarea
            name="description"
            required
            rows={7}
            minLength={30}
            maxLength={8000}
            defaultValue={job?.description ?? ""}
            placeholder={"O que a vaga pede, entregas, requisitos e rotina.\n\nDetalhes que ajudam o editor a decidir se é uma boa oportunidade."}
            className={`min-h-[160px] w-full rounded-xl border bg-panel-2 px-3 py-3 text-sm leading-relaxed text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:ring-2 focus:ring-lime/20 ${
              state.fieldErrors?.description ? "border-red-500/50" : "border-line focus:border-lime/50"
            }`}
          />
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-2 text-xs font-semibold text-zinc-400">Ferramentas pedidas</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TOOLS.map((tool) => (
              <label
                key={tool.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-panel-2 px-3 py-2.5 text-sm text-zinc-300 has-[:checked]:border-lime/60 has-[:checked]:bg-lime/5"
              >
                <input
                  type="checkbox"
                  name="tools"
                  value={tool.id}
                  className="h-4 w-4 accent-lime"
                  defaultChecked={job?.tools.includes(tool.id) ?? false}
                />
                {tool.name}
              </label>
            ))}
          </div>
          {state.fieldErrors?.tools && <p className="mt-2 text-xs text-red-400">{state.fieldErrors.tools}</p>}
          {job && job.tools.length === 0 && (
            <p className="mt-2 text-xs text-amber-300">Nenhuma ferramenta selecionada. A ficha fica marcada como incompleta.</p>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-zinc-500">
            O vínculo é aberto para a plataforma original. O CUTJOB não recebe currículos nem processa candidaturas.
          </p>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-lime px-5 text-sm font-bold text-black transition hover:bg-lime/90 disabled:opacity-60"
          >
            {pending ? "Salvando..." : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}