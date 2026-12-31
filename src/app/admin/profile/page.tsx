import type { Metadata } from "next";
import Link from "next/link";
import ConfirmButton from "@/components/ConfirmButton";
import { isAdmin } from "@/lib/auth";
import { listAgencyAccess, listCarers } from "@/lib/carers";
import { availability } from "@/lib/carerformat";
import { plDate } from "@/lib/jobformat";
import { mailEnabled } from "@/lib/notify";
import { PLANS } from "@/lib/packages";
import { profilesEnabled } from "@/lib/settings";
import { profilesAdminAction } from "./actions";

export const metadata: Metadata = { title: "Profile opiekunek – panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const CopyLink = ({ link }: { link: string }) => (
  <details className="note"><summary>Pokaż link do wejścia</summary><input type="text" readOnly value={link} aria-label="Link do wejścia" /></details>
);

export default async function AdminProfilesPage({ searchParams }: { searchParams: Promise<{ info?: string }> }) {
  if (!(await isAdmin())) return <p className="panel">Zaloguj się w <Link href="/admin">panelu</Link>.</p>;
  const [{ info }, on, carers, agencies] = await Promise.all([searchParams, profilesEnabled(), listCarers(), listAgencyAccess()]);
  return (
    <>
      <div className="adminbar">
        <div><div className="eyebrow">Panel właściciela</div><h1>Profile opiekunek</h1></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/admin">Oferty agencji</Link>
          <Link className="btn" href="/admin/zlecenia">Pakiety agencji</Link>
          <Link className="btn" href="/profil-opiekunki">Formularz opiekunki</Link>
          <Link className="btn" href="/opiekunki">Lista profili</Link>
        </div>
      </div>
      {info && <p className="msg" role="status">{info}</p>}
      <section className="panel" style={{ marginBottom: 16 }}>
        <h2>{on ? "Profile są włączone" : "Profile są wyłączone"}</h2>
        <p>{on ? "Wszyscy widzą profile, a strona „Lista opiekunek” prowadzi do zakładania profilu."
          : "Widzisz je tylko Ty. Możesz wszystko wypróbować, zanim włączysz."}</p>
        <form action={profilesAdminAction}>
          <button type="submit" name="action" value={on ? "disable" : "enable"} className={on ? "ghost" : "primary"}>{on ? "Wyłącz profile" : "Włącz profile dla wszystkich"}</button>
        </form>
      </section>
      {!mailEnabled && (
        <p className="disclosure" style={{ maxWidth: "none" }}><b>Wysyłka e-maili nie jest ustawiona.</b> Bez niej opiekunki nie dostaną linku do profilu.
          Ustaw NOTIFY_GMAIL_USER i NOTIFY_GMAIL_APP_PASSWORD na Vercelu, zanim włączysz profile.</p>
      )}

      <h2 style={{ margin: "28px 0 8px" }}>Opiekunki ({carers.length})</h2>
      <p className="note">Nie przekazuj tych danych agencjom. Agencja dostaje je sama, gdy opiekunka się zgodzi. Zablokuj spam i fałszywe profile. Link do profilu wyślij tylko tej opiekunce, gdy nie dotarł do niej e-mail.</p>
      <div className="admintable panel">
        <table>
          <thead><tr><th scope="col">Opiekunka</th><th scope="col">Kontakt</th><th scope="col">Skrót</th><th scope="col">Prośby</th><th scope="col">Status</th><th scope="col" /></tr></thead>
          <tbody>
            {!carers.length && <tr><td colSpan={6}>Nie ma jeszcze profili.</td></tr>}
            {carers.map((c) => (
              <tr key={c.id}>
                <td><b>{c.name}</b><div className="note">nr {c.id} · {plDate(c.createdOn)}</div></td>
                <td>{c.phone}<div><a href={`mailto:${c.email}`}>{c.email}</a></div>{!c.blocked && <CopyLink link={c.link} />}</td>
                <td>{c.german} · {c.experience} · {availability(c.availableFrom)}{c.hasCv && " · CV"}</td>
                <td className="num">{c.accepted} zgód, {c.pending} czeka</td>
                <td>{c.blocked ? <span className="chip promo">Zablokowany</span> : !c.confirmed ? <span className="chip no">Niepotwierdzony</span> : c.visible ? <span className="chip ok">Widoczny</span> : <span className="chip no">Ukryty</span>}</td>
                <td>
                  <form action={profilesAdminAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <button type="submit" name="action" value={c.blocked ? "unblock" : "block"} className="ghost">{c.blocked ? "Odblokuj" : "Zablokuj"}</button>{" "}
                    <ConfirmButton name="action" value="delete" className="ghost danger" question={`Usunąć na stałe profil nr ${c.id} razem z CV?`}>Usuń</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ margin: "32px 0 8px" }}>Dostęp agencji</h2>
      <p className="note">Wpisz e-mail agencji i zapisz: dostanie link do swojego panelu. Pakiet ustawiasz w zakładce <Link href="/admin/zlecenia">Pakiety agencji</Link>. Bez pakietu agencja nie zobaczy kontaktów. Puste pole odbiera dostęp.</p>
      <div className="admintable panel">
        <table>
          <thead><tr><th scope="col">Agencja</th><th scope="col">Pakiet</th><th scope="col">Prośby</th><th scope="col">E-mail do panelu</th></tr></thead>
          <tbody>
            {agencies.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td><td>{PLANS[a.plan]}</td><td className="num">{a.requests}</td>
                <td>
                  <form action={profilesAdminAction} style={{ display: "flex", gap: 6 }}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="email" name="email" defaultValue={a.email} maxLength={200} aria-label={`E-mail agencji ${a.name}`} />
                    <button type="submit" name="action" value="access" className="ghost">{a.email ? "Zapisz i wyślij link" : "Daj dostęp"}</button>
                  </form>
                  {a.link && <CopyLink link={a.link} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
