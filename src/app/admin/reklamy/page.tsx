import type { Metadata } from "next";
import Link from "next/link";
import AdCard from "@/components/AdCard";
import { adStats, getAd, listAllAds } from "@/lib/ads";
import { isAdmin } from "@/lib/auth";
import { listAgencyOptions } from "@/lib/jobs";
import { adAction } from "./actions";
import AdForm from "./AdForm";

export const metadata: Metadata = { title: "Reklamy – panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const pct = (c: number, v: number) => (v ? ` (${((c / v) * 100).toFixed(1).replace(".", ",")}%)` : "");

export default async function AdminAdsPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  if (!(await isAdmin())) return <p className="panel">Zaloguj się w <Link href="/admin">panelu</Link>.</p>;
  const { edit, saved } = await searchParams;
  const [ads, agencies, editing, stats] = await Promise.all([
    listAllAds(), listAgencyOptions(true), edit ? getAd(Number(edit)) : Promise.resolve(null), adStats(),
  ]);
  return (
    <>
      <div className="adminbar">
        <div>
          <div className="eyebrow">Panel właściciela</div>
          <h1>Reklamy agencji</h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link className="btn" href="/admin">Oferty agencji</Link>
          <Link className="btn" href="/admin/zlecenia">Zlecenia</Link>
        </div>
      </div>
      <p className="note" style={{ marginBottom: 16 }}>
        Reklama to baner przygotowany przez nas dla agencji z pakietem Premium. Zawsze ma oznaczenie „Reklama” i nie zmienia
        kolejności ani danych w porównywarce. Przed publikacją wyślij agencji podgląd (zrzut ekranu poniżej) i zapisz w notatkach,
        kiedy go zaakceptowała. Gdy aktywnych reklam jest kilka, wyświetlają się na zmianę.
      </p>
      {saved && <p className="msg" role="status">Zapisano reklamę.</p>}

      {editing && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <h2>Podgląd</h2>
          <div className="adpreview"><AdCard ad={editing} preview /></div>
        </section>
      )}

      <AdForm ad={editing} agencies={agencies.map(({ id, name }) => ({ id, name }))} />

      <div className="admintable panel">
        <table>
          <thead>
            <tr><th scope="col">Reklama</th><th scope="col">Gdzie</th><th scope="col">Wyświetlenia / kliknięcia (ten mies.)</th><th scope="col">Poprz. mies.</th><th scope="col">Status</th><th scope="col" /></tr>
          </thead>
          <tbody>
            {ads.map((a) => {
              const s = stats.get(a.id);
              return (
                <tr key={a.id}>
                  <td><b>{a.agencyName}</b><div className="note">{a.headline}</div></td>
                  <td>{[a.onHome && "Strona główna", a.onJobs && "Zlecenia"].filter(Boolean).join(", ")}
                    <div className="note">{a.startsOn || "od razu"} – {a.endsOn || "bez końca"}</div></td>
                  <td className="num">{s?.now.views ?? 0} / {s?.now.clicks ?? 0}{pct(s?.now.clicks ?? 0, s?.now.views ?? 0)}</td>
                  <td className="num">{s?.prev.views ?? 0} / {s?.prev.clicks ?? 0}</td>
                  <td>{a.active ? <span className="chip ok">Wyświetla się</span> : a.published ? <span className="chip no">Poza terminem</span> : <span className="chip no">Szkic</span>}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <Link className="btn" href={`/admin/reklamy?edit=${a.id}`}>Edytuj</Link>{" "}
                    <form action={adAction} style={{ display: "inline-flex", gap: 6 }}>
                      <input type="hidden" name="id" value={a.id} />
                      {a.published
                        ? <button type="submit" name="action" value="hide" className="ghost">Ukryj</button>
                        : <button type="submit" name="action" value="publish" className="primary">Opublikuj</button>}
                      <button type="submit" name="action" value="delete" className="ghost danger">Usuń</button>
                    </form>
                  </td>
                </tr>
              );
            })}
            {!ads.length && <tr><td colSpan={6}>Nie ma jeszcze reklam.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
