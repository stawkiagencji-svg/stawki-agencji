import { redirect } from "next/navigation";
import { enter } from "@/lib/access";

export const dynamic = "force-dynamic";

// Link z e-maila: zamieniamy go na sesję i od razu przekierowujemy, żeby token nie został w adresie ani w statystykach.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const kind = q.get("k") === "agency" ? "agency" : "carer";
  const ok = await enter(kind, q.get("t") ?? "");
  redirect((kind === "agency" ? "/panel-agencji" : "/moj-profil") + (ok ? "" : "?link=niewazny"));
}
