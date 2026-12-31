import type { Metadata } from "next";
import Link from "next/link";
import CarerChips from "@/components/CarerChips";
import LinkForm from "@/components/LinkForm";
import { currentAgency } from "@/lib/access";
import { requestsForAgency, requestsThisMonth } from "@/lib/carers";
import { formToken } from "@/lib/formguard";
import { plDate } from "@/lib/jobformat";
import { owner } from "@/lib/owner";
import { CONTACT_LIMITS, PLANS } from "@/lib/packages";
import { logoutAgency, requestAgencyLink } from "./actions";

export const metadata: Metadata = { title: "Panel agencji", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AgencyPanelPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const agency = await currentAgency();
  if (!agency) {
    const { link } = await searchParams;
    return (
      <div className="submitpage">
        <div className="eyebrow">Dla agencji</div>
        <h1>Panel agencji</h1>
        {link && <p className="disclosure">Ten link wygasł albo jest niepełny. Zamów nowy poniżej.</p>}
        <p className="lede">Wpisz e-mail agencji podany przy zamówieniu pakietu. Wyślemy link do wejścia, bez hasła.</p>
        <div className="panel"><LinkForm action={requestAgencyLink} token={formToken()} /></div>
        <p className="note" style={{ marginTop: 14 }}>Nie masz dostępu? Zobacz <Link href="/cennik">pakiety</Link> albo napisz na {owner.email}.</p>
      </div>
    );
  }
  const [requests, used] = await Promise.all([requestsForAgency(agency.offerId), requestsThisMonth(agency.offerId)]);
  const limit = CONTACT_LIMITS[agency.plan];
  return (
    <div className="submitpage carerpage">
      <div className="adminbar">
        <div><div className="eyebrow">Panel agencji</div><h1>{agency.name}</h1></div>
        <form action={logoutAgency}><button type="submit" className="ghost">Wyloguj</button></form>
      </div>
      <section className="panel">
        <h2>Pakiet {PLANS[agency.plan]}</h2>
        {limit === 0
          ? <p>Kontakt do opiekunek jest dostępny w pakiecie Standard i Premium. <Link href="/cennik">Zobacz pakiety</Link></p>
          : <p>Prośby o kontakt w tym miesiącu: <b>{used}{limit === null ? " (bez limitu)" : ` z ${limit}`}</b></p>}
        <p><Link className="btn primary" href="/opiekunki">Przeglądaj profile opiekunek</Link></p>
      </section>
      <section>
        <h2>Twoje prośby</h2>
        {!requests.length && <p className="note">Nie wysłano jeszcze żadnej prośby.</p>}
        <div className="requests">
          {requests.map((r) => (
            <article className="panel" key={r.id}>
              <div className="reqhead">
                <h3>{r.contact ? r.contact.name : `Profil nr ${r.id}`}</h3>
                {r.status === "accepted" ? <span className="chip ok">Zgoda na kontakt</span> : r.status === "declined" ? <span className="chip no">Brak zgody</span> : <span className="chip promo">Czeka na odpowiedź</span>}
              </div>
              <p className="note">Profil nr {r.id} · prośba z {plDate(r.createdOn)}</p>
              <CarerChips c={r} />
              {r.contact && (
                <>
                  <p><a href={`tel:${r.contact.phone.replace(/[^\d+]/g, "")}`}>{r.contact.phone}</a> · <a href={`mailto:${r.contact.email}`}>{r.contact.email}</a></p>
                  {r.contact.about && <p className="reqmsg">{r.contact.about}</p>}
                  {r.contact.hasCv ? <a className="btn primary" href={`/panel-agencji/cv/${r.id}`}>Pobierz CV</a> : <p className="note">Opiekunka nie dodała CV.</p>}
                </>
              )}
              {r.status === "accepted" && !r.contact && <p className="note">Opiekunka się zgodziła. Dane zobaczysz z aktywnym pakietem. <Link href="/cennik">Zobacz pakiety</Link></p>}
            </article>
          ))}
        </div>
        <p className="note">Dane opiekunek wolno wykorzystać tylko do rekrutacji. Po wycofaniu zgody trzeba je usunąć. Zasady: <Link href="/regulamin-agencji">regulamin dla agencji</Link>.</p>
      </section>
    </div>
  );
}
