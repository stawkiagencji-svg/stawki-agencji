"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { deleteWaitlistEntry, setContacted } from "@/lib/waitlist";

export async function waitlistAction(form: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(form.get("id"));
  const action = String(form.get("action"));
  if (action === "delete") await deleteWaitlistEntry(id);
  else if (action === "contacted") await setContacted(id, true);
  else if (action === "uncontacted") await setContacted(id, false);
  revalidatePath("/admin/lista-opiekunek");
}
