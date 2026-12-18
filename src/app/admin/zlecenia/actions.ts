"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { createJob, defaultExpiry, deleteJob, extendJob, hideJob, parseJobForm, setAgencyPlan, updateJob } from "@/lib/jobs";
import { isPlan } from "@/lib/packages";

export type JobFormState = { error?: string; values?: Record<string, string>; n?: number };

function refresh() {
  revalidatePath("/");
  revalidatePath("/zlecenia");
  revalidatePath("/admin/zlecenia");
}

export async function saveJob(_: JobFormState, form: FormData): Promise<JobFormState> {
  const values: Record<string, string> = {};
  for (const k of new Set(form.keys())) if (!k.startsWith("$")) values[k] = String(form.get(k));
  if (!(await isAdmin())) return { error: "Sesja wygasła. Zaloguj się ponownie.", values, n: Date.now() };
  const parsed = parseJobForm(form);
  if (!parsed.ok) return { error: parsed.error, values, n: Date.now() };
  const j = parsed.job;
  if (j.published && !j.offerId) {
    return { error: "Opublikować można tylko zlecenie agencji z porównywarki. Najpierw dodaj agencję w panelu.", values, n: Date.now() };
  }
  if (j.published && (!j.expiresOn || j.expiresOn < new Date().toISOString().slice(0, 10))) j.expiresOn = defaultExpiry();
  const id = Number(form.get("id"));
  if (id) await updateJob(id, j);
  else await createJob(j);
  refresh();
  redirect("/admin/zlecenia?saved=1");
}

export async function jobAction(form: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(form.get("id"));
  const action = String(form.get("action"));
  if (action === "delete") await deleteJob(id);
  else if (action === "extend") await extendJob(id);
  else if (action === "hide") await hideJob(id);
  refresh();
}

export async function setPlan(form: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const plan = String(form.get("plan"));
  if (isPlan(plan)) await setAgencyPlan(Number(form.get("offerId")), plan);
  refresh();
}
