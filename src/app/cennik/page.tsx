import type { Metadata } from "next";
import Link from "next/link";
import { sign } from "@/lib/auth";
import { FOUNDER_MONTHS, FOUNDER_SLOTS, FREE_FEATURES, PACKAGES, PROFILE_FEATURES, TRIAL_DAYS, type PackageKey } from "@/lib/packages";
import { profilesEnabled } from "@/lib/settings";
import { owner } from "@/lib/owner";
import OrderForm from "./OrderForm";

export const metadata: Metadata = {
  title: "Cennik dla agencji",
  description: "Pakiety dla agencji opiekuńczych: logo przy ofercie, przycisk „Aplikuj”, oferta promowana. Na start 30 dni za darmo.",
};
export const dynamic = "force-dynamic";

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ pakiet?: string }> }) {
  const { pakiet } = await searchParams;
  // Dostęp do profili pojawia się w cenniku dopiero po ich uruchomieniu.
  const profiles = await profilesEnabled();
  // Podpisany czas wyświetlenia formularza – odsiewa boty, które wysyłają go natychmiast.
  const ts = String(Date.now());
  return (
    <div className="submitpage pricing">
      <section className="pricehero">
        <div className="eyebrow">Dla agencji opieki</div>
        <h1>Cennik</h1>
        <p className="lede">Bądź tam, gdzie opiekunki porównują oferty.</p>

        <div className="plans">
          <section className="plan">
            <div className="plan-head">
              <h2>Podstawowy</h2>
              <p className="price">0 zł</p>
              <p className="sub">zawsze bezpłatnie</p>
            </div>
            <ul>{[...FREE_FEATURES, ...(profiles ? [PROFILE_FEATURES.free] : [])].map((f) => <li key={f}>{f}</li>)}</ul>
          </section>
          {(Object.keys(PACKAGES) as PackageKey[]).map((k) => (
            <section className={`plan${k === "premium" ? " best" : ""}`} key={k}>
              {k === "premium" && <span className="badge">Najwięcej widoczności</span>}
              <div className="plan-head">
                <h2>{PACKAGES[k].name}</h2>
                <p className="price">{PACKAGES[k].founder} zł <small>/ mies.</small></p>
                <p className="sub">cena regularna <s>{PACKAGES[k].regular} zł</s></p>
              </div>
              <ul>{[...(profiles ? [PROFILE_FEATURES[k]] : []), ...PACKAGES[k].features].map((f) => <li key={f}>{f}</li>)}</ul>
              <a className="btn primary" href={`?pakiet=${k}#zamow`}>Zamów {PACKAGES[k].name}</a>
            </section>
          ))}
        </div>

        <p className="founder">
          <b>−30%</b>
          <span>Cena założycielska przez pierwsze {FOUNDER_MONTHS} miesięcy dla pierwszych {FOUNDER_SLOTS} agencji,
            a na start {TRIAL_DAYS} dni za darmo.</span>
        </p>
        <p className="fair">
          Uczciwe zasady: za pieniądze nie zmieniamy stawek ani warunków i nie usuwamy opinii. Oferty promowane są zawsze
          oznaczone.
        </p>
      </section>

      <ul className="pricefacts">
        <li>Ceny końcowe: sprzedawca nie jest podatnikiem VAT, za pakiet wystawiamy rachunek (nie fakturę VAT).</li>
        <li>Płatność przelewem po okresie bezpłatnym, co miesiąc z góry. Przy płatności za 12 miesięcy z góry płacisz za 10.</li>
        <li>Pakiet możesz zakończyć w każdej chwili z końcem opłaconego miesiąca.</li>
        <li>Jednocześnie wyświetlamy najwyżej trzy oferty promowane, rotacyjnie.</li>
        <li>Szczegóły: <Link href="/regulamin-agencji">Regulamin usług dla agencji</Link>. Pytania: {owner.email}.</li>
      </ul>

      <h2 style={{ margin: "28px 0 10px" }}>Zamów pakiet</h2>
      <OrderForm token={`${ts}.${sign("order:" + ts)}`} email={owner.email} initialPackage={pakiet === "standard" ? "standard" : "premium"} />
    </div>
  );
}
