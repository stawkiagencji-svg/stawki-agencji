"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentCarerId, leave } from "@/lib/access";
import { CV_MAX_BYTES, cvType, decideRequest, deleteCarer, parseCarer, setCv, setVisible, updateCarer } from "@/lib/carers";
import { formValues } from "@/lib/formguard";

export type EditState = { ok?: string; error?: string; values?: Record<string, string>; n?: number };

async function me(): Promise<number> {
  return (await currentCarerId()) ?? redirect("/moj-profil");
}

export async function saveProfile(_: EditState, form: FormData): Promise<EditState> {
  const id = await me();
  const parsed = parseCarer(form);
  if (!parsed.ok) return { error: parsed.error, values: formValues(form), n: Date.now() };
  await updateCarer(id, parsed.carer);
  revalidatePath("/moj-profil");
  return { ok: "Zapisano zmiany.", values: formValues(form), n: Date.now() };
}

export async function uploadCv(_: EditState, form: FormData): Promise<EditState> {
  const id = await me();
  const file = form.get("cv");
  if (!(file instanceof File) || !file.size) return { error: "Wybierz plik z CV." };
  if (file.size > CV_MAX_BYTES) return { error: "Plik jest za duży. Limit to 3 MB." };
  const data = Buffer.from(await file.arrayBuffer());
  const type = cvType(data);
  if (!type) return { error: "Dodaj plik PDF, Word (.docx), JPG albo PNG." };
  await setCv(id, { data, type });
  revalidatePath("/moj-profil");
  return { ok: "CV zapisane.", n: Date.now() };
}

export async function profileAction(form: FormData): Promise<void> {
  const id = await me();
  const action = String(form.get("action"));
  if (action === "show" || action === "hide") await setVisible(id, action === "show");
  else if (action === "accept" || action === "decline") await decideRequest(id, Number(form.get("id")) || 0, action === "accept");
  else if (action === "deletecv") await setCv(id, null);
  else if (action === "logout") { await leave("carer"); redirect("/moj-profil"); }
  revalidatePath("/moj-profil");
}

export async function deleteProfile(form: FormData): Promise<void> {
  const id = await me();
  if (form.get("sure") !== "on") return;
  await deleteCarer(id);
  await leave("carer");
  redirect("/moj-profil?usunieto=1");
}
