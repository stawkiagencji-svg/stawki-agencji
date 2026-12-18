"use server";

import { headers } from "next/headers";
import { sign } from "@/lib/auth";
import { createJobSubmission, jobLimitReached, parseJobForm } from "@/lib/jobs";
import { jobPay } from "@/lib/jobformat";
import { notify } from "@/lib/notify";
import { PLANS } from "@/lib/packages";

export type JobSubmitState = { error?: string; ok?: boolean; values?: Record<string, string>; n?: number };

const MIN_FILL_MS = 4000;
const MAX_FILL_MS = 1000 * 60 * 60 * 24;

export async function submitJob(_: JobSubmitState, form: FormData): Promise<JobSubmitState> {
  const values: Record<string, string> = {};
  for (const k of new Set(form.keys())) if (!k.startsWith("$")) values[k] = String(form.get(k));
  const fail = (error: string) => ({ error, values, n: Date.now() });

  if (String(form.get("company_url") ?? "")) return { ok: true, n: Date.now() };
  const [ts, mac] = String(form.get("t") ?? "").split(".");
  if (!ts || !mac || sign("form:" + ts) !== mac) return fail("Odśwież stronę i wyślij formularz ponownie.");
  const age = Date.now() - Number(ts);
  if (age < MIN_FILL_MS) return { ok: true, n: Date.now() };
  if (age > MAX_FILL_MS) return fail("Formularz wygasł. Odśwież stronę i wyślij go ponownie.");

  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Podaj poprawny e-mail agencji.");
  if (form.get("consent") !== "on") return fail("Zaznacz zgodę na kontakt w sprawie zlecenia.");
  if (form.get("truthful") !== "on") return fail("Potwierdź, że reprezentujesz agencję i zlecenie jest aktualne.");

  form.delete("featured");
  form.delete("published");
  form.delete("expiresOn");
  const parsed = parseJobForm(form);
  if (!parsed.ok) return fail(parsed.error);
  const j = parsed.job;

  if (j.offerId) {
    const { reached, limit, plan } = await jobLimitReached(j.offerId);
    if (reached) {
      return fail(`Pakiet ${PLANS[plan]} obejmuje ${limit} ${limit === 1 ? "aktywne zlecenie" : "aktywnych zleceń"}. ` +
        "Poczekaj, aż poprzednie wygaśnie, albo wybierz większy pakiet w cenniku dla agencji.");
    }
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const error = await createJobSubmission(j, { email, ipHash: sign("ip:" + ip) });
  if (error) return fail(error);
  await notify(`Nowe zlecenie do sprawdzenia: ${j.title}`, [
    ["Agencja", j.offerId ? `(z listy, id ${j.offerId})` : j.agencyName], ["E-mail", email],
    ["Tytuł", j.title], ["Miejsce", j.location], ["Stawka", jobPay(j) ?? j.payNote],
  ], email);
  return { ok: true, n: Date.now() };
}
