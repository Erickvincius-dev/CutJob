"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteJob, getJobById, saveJob, setJobActive } from "@/lib/db";
import { importJobsFromUnknown } from "@/lib/import-jobs";
import { fieldErrors, jobInputSchema } from "@/lib/job-schema";
import { isAdmin, signIn, signOut } from "@/lib/auth";
import { ZodError } from "zod";

export type FormState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

function readForm(formData: FormData) {
  return jobInputSchema.parse({
    title: formData.get("title"),
    description: formData.get("description"),
    client: formData.get("client") ?? "",
    source: formData.get("source"),
    sourceLabel: formData.get("sourceLabel") ?? "",
    sourceUrl: formData.get("sourceUrl"),
    level: formData.get("level"),
    employmentType: formData.get("employmentType"),
    salary: formData.get("salary") ?? "",
    tools: formData.getAll("tools").map(String),
    postedAt: formData.get("postedAt") || undefined,
  });
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ok = await signIn(String(formData.get("password") ?? ""));
  if (!ok) return { ok: false, error: "Senha inválida. Tente novamente." } as const;
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function createJobAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { ok: false, error: "Sessão expirada. Entre novamente." };

  let parsed;
  try {
    parsed = jobInputSchema.parse(readForm(formData));
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, fieldErrors: fieldErrors(error) };
    throw error;
  }

  if (parsed.tools.length === 0) {
    return { ok: false, fieldErrors: { tools: "Escolha ao menos uma ferramenta." } };
  }

  try {
    saveJob({ ...parsed, externalId: `manual-${randomUUID()}` });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return { ok: false, error: "Não foi possível salvar a vaga. Tente novamente." };
  }
}

export async function updateJobAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { ok: false, error: "Sessão expirada. Entre novamente." };

  const id = Number(formData.get("id"));
  const existing = id ? getJobById(id) : null;
  if (!existing) return { ok: false, error: "Vaga não encontrada." };
  if (!existing.externalId) return { ok: false, error: "Vaga sem identificador externo." };

  let parsed;
  try {
    parsed = jobInputSchema.parse(readForm(formData));
  } catch (error) {
    if (error instanceof ZodError) return { ok: false, fieldErrors: fieldErrors(error) };
    throw error;
  }

  try {
    saveJob({ ...parsed, source: existing.source, externalId: existing.externalId });
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/vaga/${existing.slug}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Não foi possível salvar as alterações. Tente novamente." };
  }
}

export type ImportState = {
  ok: boolean;
  imported: number;
  total: number;
  errors: string[];
  error?: string;
};

export async function importJobsAction(_prev: ImportState, formData: FormData): Promise<ImportState> {
  if (!(await isAdmin())) {
    return { ok: false, imported: 0, total: 0, errors: [], error: "Sessão expirada. Entre novamente." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, imported: 0, total: 0, errors: [], error: "Selecione um arquivo JSON." };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { ok: false, imported: 0, total: 0, errors: [], error: "O arquivo deve ter no máximo 2 MB." };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    return { ok: false, imported: 0, total: 0, errors: [], error: "O arquivo não é um JSON válido." };
  }

  const result = importJobsFromUnknown(raw, `import-${Date.now()}`);
  revalidatePath("/");
  revalidatePath("/admin");

  return {
    ok: result.imported > 0 && result.errors.length === 0,
    imported: result.imported,
    total: result.total,
    errors: result.errors,
  };
}

export async function toggleJobAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "1";
  setJobActive(id, active);
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function deleteJobAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;
  deleteJob(id);
  revalidatePath("/");
  revalidatePath("/admin");
}