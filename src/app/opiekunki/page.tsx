import type { Metadata } from "next";
import Link from "next/link";
import CarerChips from "@/components/CarerChips";
import { currentAgency } from "@/lib/access";
import { listTeasers, requestsForAgency, requestsThisMonth } from "@/lib/carers";
import { CONTACT_LIMITS, PLANS } from "@/lib/packages";
import { profilesOpen } from "@/lib/settings";
import { EXPERIENCE, GERMAN_LEVELS } from "@/lib/waitlist-options";
import AskForm from "./AskForm";

export const metadata: Metadata = {
  title: "Profile opiekunek",
  description: "Opiekunki gotowe do wyjazdu do Niemiec: poziom niemieckiego, doświadczenie i termin. Kontakt i CV po zgodzie opiekunki.",
};
export const dynamic = "force-dynamic";

const STATUS = { pending: "Czekamy na odpowiedź opiekunki", accepted: "Opiekunka się zgodziła", declined: "Opiekunka odmówiła" };

export default async function CarersPage({ searchParams }: { searchParams: Promise<{ niemiecki?: string; doswiadczenie?: string; prawo?: string }> }) {
  if (!(await profilesOpen())) {
    return (
      <div className="submitpage">
        <div className="eyebrow">Wkrótce</div>
        <h1>Profile opiekunek</h1>
        <p className="lede">Przygotowujemy profile opiekunek. Jesteś opiekunką? <Link href="/lista-opiekunek">Zapisz się na listę</Link>, a damy Ci znać o starcie.</p>
      </div>
    );
  }
  const q = await searchParams;
  const [all, agency] = await Promise.all([listTeasers(), currentAgency()]);
  const [mine, used] = agency ? await Promise.all([requestsForAgency(agency.offerId), requestsThisMonth(agency.offerId)]) : [[], 0];
  const asked = new Map(mine.map((r) => [r.id, r.status]));
  const g = GERMAN_LEVELS.indexOf(q.niemiecki ?? ""), x = EXPERIENCE.indexOf(q.doswiadczenie ?? "");
  const shown = all.filter((c) => GERMAN_LEVELS.indexOf(c.german) >= g && EXPERIENCE.indexOf(c.experience) >= x && (!q.prawo || c.driving));
  const limit = agency ? CONTACT_LIMITS[agency.plan] : 0;

  return (
    <div className="jobspage">
      <div className="eyebrow">Dla agencji</div>
      <h1>Profile opiekunek</h1>
      <p className="lede">Opiekunki same publikują swoje profile. Widać skrót, a imię, telefon i CV agencja z pakietem zobaczy po zgodzie opiekunki.</p>
      {agency ? (
        <p className="panel agencyinfo">
          <span><b>{agency.name}</b> · pakiet {PLANS[agency.plan]}{limit !== 0 && <> · prośby w tym miesiącu: {used}{limit !== null && ` z ${limit}`}</>}</span>
          <Link href="/panel-agencji">Panel agencji</Link>
        </p>
      ) : (
        <p className="note">Masz pakiet? <Link href="/panel-agencji">Wejdź do panelu agencji</Link>. Jesteś opiekunką? <Link href="/profil-opiekunki">Załóż profil za darmo</Link>.</p>
      )}
      <form className="panel carerfilters">
        <label>Niemiecki co najmniej
          <select name="niemiecki" defaultValue={q.niemiecki ?? ""}><option value="">Dowolny</option>{GERMAN_LEVELS.slice(1).map((o) => <option key={o}>{o}</option>)}</select>
        </label>
        <label>Doświadczenie co najmniej
          <select name="doswiadczenie" defaultValue={q.doswiadczenie ?? ""}><option value="">Dowolne</option>{EXPERIENCE.slice(1).map((o) => <option key={o}>{o}</option>)}</select>
        </label>
        <label className="chk"><input type="checkbox" name="prawo" value="1" defaultChecked={!!q.prawo} /> Prawo jazdy</label>
        <button type="submit">Pokaż</button>
      </form>
      <p className="note">Profile: {shown.length}{shown.length !== all.length && ` z ${all.length}`}</p>
      {!shown.length && <div className="panel"><p>{all.length ? "Żaden profil nie spełnia tych warunków. Zmień filtry." : "Nie ma jeszcze profili. Zajrzyj wkrótce."}</p></div>}
      <div className="requests">
        {shown.map((c) => {
          const status = asked.get(c.id);
          return (
            <article className="panel" key={c.id}>
              <h2>Profil nr {c.id}</h2>
              <CarerChips c={c} />
              {status ? <p className="note">{STATUS[status]}. <Link href="/panel-agencji">Zobacz w panelu</Link></p>
                : agency && limit !== 0 ? <AskForm carerId={c.id} />
                : <Link className="btn primary" href="/cennik">Odblokuj kontakt w pakiecie</Link>}
            </article>
          );
        })}
      </div>
    </div>
  );
}
