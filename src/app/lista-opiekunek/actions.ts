"use server";

import { headers } from "next/headers";
import { sign } from "@/lib/auth";
import { notify } from "@/lib/notify";
import { addToWaitlist, EXPERIENCE, GERMAN_LEVELS } from "@/lib/waitlist";

export type WaitlistState = { error?: string; ok?: boolean; values?: Record<string, string>; n?: number };

const MIN_FILL_MS = 4000;
const MAX_FILL_MS = 1000 * 60 * 60 * 24;

export async function joinWaitlist(_: WaitlistState, form: FormData): Promise<WaitlistState> {
  const values: Record<string, string> = {};
  for (const k of new Set(form.keys())) if (!k.startsWith("$")) values[k] = String(form.get(k));
  const fail = (error: string) => ({ error, values, n: Date.now() });

  if (String(form.get("company_url") ?? "")) return { ok: true, n: Date.now() };
  const [ts, mac] = String(form.get("t") ?? "").split(".");
  if (!ts || !mac || sign("form:" + ts) !== mac) return fail("Odśwież stronę i wyślij formularz ponownie.");
  const age = Date.now() - Number(ts);
  if (age < MIN_FILL_MS) return { ok: true, n: Date.now() };
  if (age > MAX_FILL_MS) return fail("Formularz wygasł. Odśwież stronę i wyślij go ponownie.");

  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  const name = get("name", 80);
  const phone = get("phone", 30);
  const email = get("email", 200);
  if (!name) return fail("Wpisz swoje imię.");
  if (!phone && !email) return fail("Podaj telefon albo e-mail, żebyśmy mogli dać Ci znać.");
  if (phone && !/^\+?[\d\s()-]{9,20}$/.test(phone)) return fail("Sprawdź numer telefonu.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Sprawdź adres e-mail.");
  const german = get("german", 40);
  const experience = get("experience", 40);
  if (german && !GERMAN_LEVELS.includes(german)) return fail("Wybierz poziom niemieckiego z listy.");
  if (experience && !EXPERIENCE.includes(experience)) return fail("Wybierz doświadczenie z listy.");
  if (form.get("consent") !== "on") return fail("Zaznacz zgodę na kontakt, żebyśmy mogli dać Ci znać.");

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const entry = {
    name, phone, email, german, experience,
    available: get("available", 60), note: get("note", 500), source: get("zrodlo", 40),
  };
  const error = await addToWaitlist(entry, sign("ip:" + ip));
  if (error) return fail(error);
  await notify(`Nowa opiekunka na liście: ${name}`, [
    ["Imię", name], ["Telefon", phone], ["E-mail", email], ["Niemiecki", german], ["Doświadczenie", experience],
    ["Dostępna od", entry.available], ["Uwagi", entry.note], ["Źródło", entry.source],
  ], email);
  return { ok: true, n: Date.now() };
}
