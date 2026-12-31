"use server";

import { revalidatePath } from "next/cache";
import { currentAgency } from "@/lib/access";
import { requestContact } from "@/lib/carers";
import { profilesOpen } from "@/lib/settings";

export type AskState = { ok?: boolean; error?: string };

export async function askForContact(_: AskState, form: FormData): Promise<AskState> {
  const agency = await currentAgency();
  if (!agency) return { error: "Sesja wygasła. Wejdź ponownie do panelu agencji." };
  if (!(await profilesOpen())) return { error: "Profile są chwilowo wyłączone." };
  const error = await requestContact(Number(form.get("carerId")) || 0, agency.offerId, String(form.get("message") ?? "").trim().slice(0, 500));
  if (error) return { error };
  revalidatePath("/opiekunki");
  return { ok: true };
}
