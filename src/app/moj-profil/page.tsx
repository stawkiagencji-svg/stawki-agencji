import type { Metadata } from "next";
import Link from "next/link";
import CarerChips from "@/components/CarerChips";
import LinkForm from "@/components/LinkForm";
import { currentCarerId } from "@/lib/access";
import { getCarer, requestsForCarer } from "@/lib/carers";
import { formToken } from "@/lib/formguard";
import { plDate } from "@/lib/jobformat";
import { requestCarerLink } from "../profil-opiekunki/actions";
import { deleteProfile, profileAction } from "./actions";
import { EditProfile, UploadCv } from "./EditForms";

export const metadata: Metadata = { title: "Mój profil", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function MyProfilePage({ searchParams }: { searchParams: Promise<{ link?: string; usunieto?: string }> }) {
  const { link, usunieto } = await searchParams;
  const id = await currentCarerId();
  const c = id ? await getCarer(id) : null;
  if (!c) {
    return (
      <div className="submitpage">
        <div className="eyebrow">Dla opiekunek</div>
        <h1>Mój profil</h1>
        {usunieto && <p className="panel" role="status"><b>Profil i CV zostały usunięte.</b></p>}
        {link && <p className="disclosure">Ten link wygasł albo jest niepełny. Zamów nowy poniżej.</p>}
        <p className="lede">Wpisz e-mail podany w profilu. Wyślemy Ci link do wejścia, bez hasła.</p>
        <div className="panel"><LinkForm action={requestCarerLink} token={formToken()} /></div>
        <p className="note" style={{ marginTop: 14 }}>Nie masz jeszcze profilu? <Link href="/profil-opiekunki">Załóż go za darmo</Link>.</p>
      </div>
    );
  }
  const requests = await requestsForCarer(c.id);
  return (
    <div className="submitpage carerpage">
      <div className="adminbar">
        <div><div className="eyebrow">Profil nr {c.id}</div><h1>Dzień dobry, {c.name}</h1></div>
        <form action={profileAction}><button type="submit" name="action" value="logout" className="ghost">Wyloguj</button></form>
      </div>

      <section className="panel">
        <h2>{c.visible ? "Twój profil jest widoczny" : "Twój profil jest ukryty"}</h2>
        <p>{c.visible ? "Agencje widzą ten skrót i mogą prosić o kontakt:" : "Nikt go teraz nie widzi. Po włączeniu agencje zobaczą tylko ten skrót:"}</p>
        <CarerChips c={c} />
        <form action={profileAction} className="formactions">
          {c.visible
            ? <button type="submit" name="action" value="hide">Ukryj mój profil</button>
            : <button type="submit" name="action" value="show" className="primary">Pokaż mój profil agencjom</button>}
        </form>
      </section>

      <section>
        <h2>Prośby agencji</h2>
        {!requests.length && <p className="note">Nie ma jeszcze próśb. Gdy się pojawią, wyślemy Ci e-mail.</p>}
        <div className="requests">
          {requests.map((r) => (
            <article className={`panel${r.status === "pending" ? " waiting" : ""}`} key={r.id}>
              <div className="reqhead">
                <h3>{r.agency}</h3>
                {r.status === "accepted" ? <span className="chip ok">Widzi Twoje dane</span> : r.status === "declined" ? <span className="chip no">Bez dostępu</span> : <span className="chip promo">Czeka na Ciebie</span>}
              </div>
              <p className="note">{plDate(r.createdOn)}</p>
              {r.message && <p className="reqmsg">{r.message}</p>}
              <p className="note">
                {r.status === "accepted" ? "Możesz cofnąć zgodę. Agencja straci dostęp i poprosimy ją o usunięcie Twoich danych."
                  : `Jeśli się zgodzisz, ${r.agency} zobaczy Twoje imię, telefon, e-mail, opis i CV. Inne agencje nadal ich nie zobaczą.`}
              </p>
              <form action={profileAction} className="formactions">
                <input type="hidden" name="id" value={r.id} />
                {r.status !== "accepted" && <button type="submit" name="action" value="accept" className="primary">{r.status === "declined" ? "Jednak się zgadzam" : "Zgadzam się"}</button>}
                {r.status !== "declined" && <button type="submit" name="action" value="decline">{r.status === "accepted" ? "Cofnij zgodę" : "Nie"}</button>}
              </form>
            </article>
          ))}
        </div>
        <p className="note">Zanim się zgodzisz, sprawdź <Link href="/">warunki i opinie o agencji</Link>.</p>
      </section>

      <section className="panel">
        <h2>Twoje CV</h2>
        {c.hasCv
          ? <form action={profileAction} className="formactions" style={{ marginTop: 0 }}>
              <a className="btn" href="/moj-profil/cv">Pobierz swoje CV</a>
              <button type="submit" name="action" value="deletecv" className="ghost danger">Usuń CV</button>
            </form>
          : <p className="note">Nie dodałaś jeszcze CV. Nie jest obowiązkowe, ale ułatwia agencji decyzję.</p>}
        <UploadCv has={c.hasCv} />
        <p className="note">Usuń z CV numer PESEL, dane o zdrowiu i nazwiska podopiecznych.</p>
      </section>

      <section>
        <h2>Popraw dane</h2>
        <EditProfile initial={{
          name: c.name, phone: c.phone, german: c.german, experience: c.experience, availableFrom: c.availableFrom, about: c.about, driving: c.driving ? "on" : "",
        }} />
      </section>

      <section className="panel">
        <h2>Usuń profil</h2>
        <p className="note">Usuniemy od razu profil, CV i wszystkie zgody. Tego nie da się cofnąć.</p>
        <form action={deleteProfile} className="formactions">
          <label className="chk"><input type="checkbox" name="sure" required /> Tak, chcę usunąć profil</label>
          <button type="submit" className="ghost danger">Usuń na stałe</button>
        </form>
      </section>
    </div>
  );
}
