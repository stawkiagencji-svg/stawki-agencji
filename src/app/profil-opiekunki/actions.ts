"use server";

import { after } from "next/server";
import type { LinkState } from "@/components/LinkForm";
import { createCarer, parseCarer, sendCarerLink } from "@/lib/carers";
import { checkForm, formValues, ipHash, isEmail } from "@/lib/formguard";
import { profilesOpen } from "@/lib/settings";

export type ProfileState = { ok?: boolean; error?: string; values?: Record<string, string>; n?: number };

export async function createProfile(_: ProfileState, form: FormData): Promise<ProfileState> {
  const fail = (error: string) => ({ error, values: formValues(form), n: Date.now() });
  const guard = checkForm(form);
  if (guard === "bot") return { ok: true };
  if (guard) return fail(guard);
  if (!(await profilesOpen())) return fail("Profile nie są jeszcze uruchomione.");
  const parsed = parseCarer(form);
  if (!parsed.ok) return fail(parsed.error);
  const email = String(form.get("email") ?? "").trim();
  if (!isEmail(email)) return fail("Sprawdź adres e-mail.");
  if (form.get("adult") !== "on") return fail("Profil może założyć tylko osoba pełnoletnia.");
  if (form.get("consent") !== "on") return fail("Zaznacz zgodę, żebyśmy mogli założyć profil.");
  const error = await createCarer(parsed.carer, email, await ipHash());
  if (error) return fail(error);
  after(() => sendCarerLink(email));
  return { ok: true };
}

export async function requestCarerLink(_: LinkState, form: FormData): Promise<LinkState> {
  const guard = checkForm(form, 0);
  if (guard && guard !== "bot") return { error: guard };
  const email = String(form.get("email") ?? "").trim();
  if (!isEmail(email)) return { error: "Sprawdź adres e-mail." };
  if (!guard) after(() => sendCarerLink(email));
  return { ok: true };
}
