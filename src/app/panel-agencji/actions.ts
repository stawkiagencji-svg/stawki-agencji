"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import type { LinkState } from "@/components/LinkForm";
import { leave } from "@/lib/access";
import { sendAgencyLink } from "@/lib/carers";
import { checkForm, isEmail } from "@/lib/formguard";

export async function requestAgencyLink(_: LinkState, form: FormData): Promise<LinkState> {
  const guard = checkForm(form, 0);
  if (guard && guard !== "bot") return { error: guard };
  const email = String(form.get("email") ?? "").trim();
  if (!isEmail(email)) return { error: "Sprawdź adres e-mail." };
  if (!guard) after(async () => { await sendAgencyLink(email); });
  return { ok: true };
}

export async function logoutAgency(): Promise<void> {
  await leave("agency");
  redirect("/panel-agencji");
}
