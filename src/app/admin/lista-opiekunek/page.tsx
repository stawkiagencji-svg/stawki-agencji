import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { plDate } from "@/lib/jobformat";
import { listWaitlist } from "@/lib/waitlist";
import { waitlistAction } from "./actions";

export const metadata: Metadata = { title: "Lista opiekunek – panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminWaitlistPage() {
  if (!(await isAdmin())) return <p className="panel">Zaloguj się w <Link href="/admin">panelu</Link>.</p>;
  const list = await listWaitlist();
  const fresh = list.filter((e) => !e.contacted).length;
  const sources = new Map<string, number>();
  for (const e of list) sources.set(e.source || "bezpośrednio", (sources.get(e.source || "bezpośrednio") ?? 0) + 1);

  return (
    <>
      <div className="adminbar">
        <div>
          <div className="eyebrow">Panel właściciela</div>
          <h1>Lista opiekunek</h1>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/admin">Oferty agencji</Link>
          <Link className="btn" href="/admin/zlecenia">Zlecenia</Link>
          <Link className="btn" href="/lista-opiekunek">Zobacz formularz</Link>
        </div>
      </div>
      <p className="panel" style={{ marginBottom: 16 }}>
        <b>Na liście: {list.length}</b>, w tym bez kontaktu: {fresh}.{" "}
        {sources.size > 0 && <>Skąd: {[...sources].map(([s, n]) => `${s} ${n}`).join(", ")}.</>}
        <br /><span className="note">Te dane służą tylko do powiadomienia o starcie profili. Nie przekazuj ich agencjom. Wpisy usuwają się same po 12 miesiącach.</span>
      </p>
      <div className="admintable panel">
        <table>
          <thead>
            <tr><th scope="col">Opiekunka</th><th scope="col">Kontakt</th><th scope="col">O niej</th><th scope="col">Status</th><th scope="col" /></tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={5}>Nikt jeszcze się nie zapisał.</td></tr>}
            {list.map((e) => (
              <tr key={e.id}>
                <td><b>{e.name}</b><div className="note">zapis {plDate(e.createdOn)}{e.source && ` · ${e.source}`}</div></td>
                <td>{e.phone && <div><a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>{e.phone}</a></div>}
                  {e.email && <div><a href={`mailto:${e.email}`}>{e.email}</a></div>}</td>
                <td>{[e.german && `niemiecki: ${e.german}`, e.experience, e.available && `wyjazd: ${e.available}`].filter(Boolean).join(" · ")}
                  {e.note && <div className="note">{e.note}</div>}</td>
                <td>{e.contacted ? <span className="chip ok">Skontaktowano</span> : <span className="chip">Nowa</span>}</td>
                <td>
                  <form action={waitlistAction} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <input type="hidden" name="id" value={e.id} />
                    <button type="submit" name="action" value={e.contacted ? "uncontacted" : "contacted"}>
                      {e.contacted ? "Cofnij" : "Oznacz kontakt"}</button>
                    <button type="submit" name="action" value="delete" className="ghost">Usuń</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
