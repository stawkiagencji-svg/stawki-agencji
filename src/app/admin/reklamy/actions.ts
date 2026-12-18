"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { AD_IMAGE_MAX_BYTES, deleteAd, imageType, parseAdForm, saveAd, setAdImage, setAdPublished } from "@/lib/ads";

export type AdFormState = { error?: string; values?: Record<string, string>; n?: number };

function refresh() {
  revalidatePath("/");
  revalidatePath("/zlecenia");
  revalidatePath("/admin/reklamy");
}

export async function saveAdAction(_: AdFormState, form: FormData): Promise<AdFormState> {
  const values: Record<string, string> = {};
  for (const k of new Set(form.keys())) if (!k.startsWith("$") && k !== "image") values[k] = String(form.get(k));
  const fail = (error: string) => ({ error, values, n: Date.now() });
  if (!(await isAdmin())) return fail("Sesja wygasła. Zaloguj się ponownie.");
  const parsed = parseAdForm(form);
  if (!parsed.ok) return fail(parsed.error);

  const file = form.get("image");
  let img: { data: Buffer; type: string } | null = null;
  if (file && typeof file !== "string" && file.size > 0) {
    if (file.size > AD_IMAGE_MAX_BYTES) return fail("Zdjęcie jest za duże. Maksymalnie 500 KB.");
    const data = Buffer.from(await file.arrayBuffer());
    const type = imageType(data);
    if (!type) return fail("Zdjęcie musi być plikiem PNG, JPG albo WEBP.");
    img = { data, type };
  }
  const id = await saveAd(Number(form.get("id")) || 0, parsed.ad);
  if (img) await setAdImage(id, img);
  else if (form.get("removeImage") === "on") await setAdImage(id, null);
  refresh();
  redirect(`/admin/reklamy?saved=1&edit=${id}`);
}

export async function adAction(form: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(form.get("id"));
  const action = String(form.get("action"));
  if (action === "delete") await deleteAd(id);
  else await setAdPublished(id, action === "publish");
  refresh();
}
