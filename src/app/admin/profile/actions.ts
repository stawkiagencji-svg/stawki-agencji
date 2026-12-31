"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { deleteCarer, sendAgencyLink, setAgencyEmail, setBlocked } from "@/lib/carers";
import { isEmail } from "@/lib/formguard";
import { setProfilesEnabled } from "@/lib/settings";

const back = (msg: string) => redirect(`/admin/profile?info=${encodeURIComponent(msg)}`);

export async function profilesAdminAction(form: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(form.get("id")) || 0;
  const action = String(form.get("action"));
  if (action === "enable" || action === "disable") {
    await setProfilesEnabled(action === "enable");
    revalidatePath("/", "layout");
  } else if (action === "delete") await deleteCarer(id);
  else if (action === "block" || action === "unblock") await setBlocked(id, action === "block");
  else if (action === "access") {
    const email = String(form.get("email") ?? "").trim();
    if (email && !isEmail(email)) back("Sprawdź adres e-mail agencji.");
    const error = await setAgencyEmail(id, email);
    if (error) back(error);
    if (!email) back("Dostęp agencji został odebrany.");
    back((await sendAgencyLink(email)) ? `Zapisano. Link wysłany na ${email}.` : "Zapisano. Link nie został wysłany (wysłano go w ostatnich 5 minutach albo poczta nie działa). Możesz skopiować go z tabeli.");
  }
  revalidatePath("/admin/profile");
}
