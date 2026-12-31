import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { jobClicks } from "@/lib/clicks";
import { getJob, listAgencyOptions, listAllJobs } from "@/lib/jobs";
import { plDate } from "@/lib/jobformat";
import { JOB_LIMITS, PLANS, type PlanKey } from "@/lib/packages";
import { jobAction, setPlan } from "./actions";
import JobForm from "./JobForm";

export const metadata: Metadata = { title: "Zlecenia – panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminJobsPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  if (!(await isAdmin())) return <p className="panel">Zaloguj się w <Link href="/admin">panelu</Link>.</p>;
  const { edit, saved } = await searchParams;
  const [jobs, agencies, editing, clicks] = await Promise.all([
    listAllJobs(), listAgencyOptions(true), edit ? getJob(Number(edit)) : Promise.resolve(null), jobClicks(),
  ]);
  const pending = jobs.filter((j) => j.origin === "form" && !j.published).length;
  const today = new Date().toISOString().slice(0, 10);
  const activeBy = new Map<number, number>();
  for (const j of jobs) if (j.active && j.offerId) activeBy.set(j.offerId, (activeBy.get(j.offerId) ?? 0) + 1);

  return (
    <>
      <div className="adminbar">
        <div>
          <div className="eyebrow">Panel właściciela</div>
          <h1>Zlecenia agencji</h1>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/admin">Oferty agencji</Link>
          <Link className="btn" href="/admin/reklamy">Reklamy</Link>
          <Link className="btn" href="/admin/lista-opiekunek">Lista opiekunek</Link>
          <Link className="btn" href="/admin/profile">Profile opiekunek</Link>
          <Link className="btn" href="/zlecenia">Zobacz zlecenia</Link>
        </div>
      </div>
      {saved && <p className="msg" role="status">Zapisano zlecenie.</p>}
      {pending > 0 && (
        <p className="panel" style={{ marginBottom: 16 }}>
          <b>Nowe zlecenia z formularza: {pending}.</b> Są na górze tabeli. Sprawdź, czy wysłała je agencja (e-mail z domeny agencji
          albo telefon), popraw treść, zaznacz „Opublikowane” i zapisz. Spam usuń.
        </p>
      )}

      <JobForm job={editing} agencies={agencies.map(({ id, name }) => ({ id, name }))} />

      <div className="admintable panel">
        <table>
          <thead>
            <tr><th scope="col">Zlecenie</th><th scope="col">Agencja</th><th scope="col">Status</th><th scope="col">Kliknięcia „Aplikuj”</th><th scope="col" /></tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id}>
                <td>{j.title}<div className="note">{j.location} · dodano {plDate(j.createdOn)}</div></td>
                <td>{j.agencyName}{!j.offerId && <div className="note">spoza porównywarki</div>}
                  {j.submitterEmail && <div className="note"><a href={`mailto:${j.submitterEmail}`}>{j.submitterEmail}</a></div>}</td>
                <td>
                  {j.active ? <span className="chip ok">Aktywne do {plDate(j.expiresOn)}</span>
                    : !j.published ? <span className="chip no">{j.origin === "form" ? "Zgłoszenie – do sprawdzenia" : "Szkic"}</span>
                    : j.expiresOn && j.expiresOn < today ? <span className="chip no">Wygasło {plDate(j.expiresOn)}</span>
                    : <span className="chip no">Agencja niewidoczna</span>}{" "}
                  {j.featured && <span className="chip promo">Wyróżnione</span>}
                </td>
                <td className="num">{clicks.get(j.id) ?? 0}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <Link className="btn" href={`/admin/zlecenia?edit=${j.id}`}>Edytuj</Link>{" "}
                  <form action={jobAction} style={{ display: "inline-flex", gap: 6 }}>
                    <input type="hidden" name="id" value={j.id} />
                    {j.offerId && <button type="submit" name="action" value="extend" className="ghost">{j.published ? "Przedłuż o 30 dni" : "Opublikuj na 30 dni"}</button>}
                    {j.published && <button type="submit" name="action" value="hide" className="ghost">Ukryj</button>}
                    <button type="submit" name="action" value="delete" className="ghost danger">Usuń</button>
                  </form>
                </td>
              </tr>
            ))}
            {!jobs.length && <tr><td colSpan={5}>Nie ma jeszcze zleceń.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ margin: "32px 0 8px" }}>Pakiety agencji</h2>
      <p className="note" style={{ marginBottom: 12 }}>
        Pakiet decyduje o limicie zleceń (Podstawowy 1, Standard 5, Premium bez limitu) i próśb o kontakt z opiekunkami (Podstawowy brak, Standard 10 miesięcznie, Premium bez limitu). Ustaw go, gdy aktywujesz zamówienie.
      </p>
      <div className="admintable panel">
        <table>
          <thead><tr><th scope="col">Agencja</th><th scope="col">Aktywne zlecenia</th><th scope="col">Pakiet</th></tr></thead>
          <tbody>
            {agencies.map((a) => {
              const limit = JOB_LIMITS[a.plan];
              return (
                <tr key={a.id}>
                  <td>{a.name}{!a.published && <span className="note"> (szkic)</span>}</td>
                  <td className="num">{activeBy.get(a.id) ?? 0} / {limit ?? "∞"}</td>
                  <td>
                    <form action={setPlan} style={{ display: "inline-flex", gap: 6 }}>
                      <input type="hidden" name="offerId" value={a.id} />
                      <select name="plan" defaultValue={a.plan}>
                        {(Object.keys(PLANS) as PlanKey[]).map((p) => <option key={p} value={p}>{PLANS[p]}</option>)}
                      </select>
                      <button type="submit" className="ghost">Zapisz</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
