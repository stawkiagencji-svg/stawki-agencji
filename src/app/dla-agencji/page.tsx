import type { Metadata } from "next";
import Link from "next/link";
import { owner } from "@/lib/owner";

export const metadata: Metadata = {
  title: "Dla agencji – cennik",
  description:
    "Bezpłatny wpis w porównywarce Stawki Agencji oraz abonamenty Standard i Premium dla agencji opieki: logo, przycisk „Aplikuj”, oferta promowana.",
};

type Plan = {
  name: string;
  price: string;
  regular?: string;
  note: string;
  features: string[];
  featured?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Podstawowy",
    price: "0 zł",
    note: "zawsze bezpłatnie",
    features: [
      "Agencja na liście i w porównaniu ofert",
      "Opinie opiekunek",
      "Aktualizacja danych co 1–2 miesiące",
      "Zgłoszenie lub poprawka danych przez formularz",
    ],
  },
  {
    name: "Standard",
    price: "104 zł",
    regular: "149 zł",
    note: "miesięcznie · cena założycielska",
    features: [
      "Wszystko z pakietu Podstawowego",
      "Logo agencji przy ofercie",
      "Przycisk „Aplikuj na stronie agencji” prowadzący do Państwa formularza",
      "Znaczek „Dane potwierdzone przez agencję”",
      "Zmiany danych w ciągu 48 godzin",
    ],
  },
  {
    name: "Premium",
    price: "244 zł",
    regular: "349 zł",
    note: "miesięcznie · cena założycielska",
    featured: true,
    features: [
      "Wszystko z pakietu Standard",
      "Oferta promowana na początku listy (wyraźnie oznaczona)",
      "Post o agencji na naszym Facebooku raz w miesiącu",
      "Odpowiedzi agencji pod opiniami opiekunek",
      "Zmiany danych w ciągu 24 godzin",
    ],
  },
];

const ORDER_BODY = `Dzień dobry,

zamawiam abonament w porównywarce Stawki Agencji.

Pakiet: Standard / Premium
Płatność: miesięczna / roczna
Nazwa firmy:
NIP:
Adres:
Osoba kontaktowa (imię i nazwisko):
E-mail:
Telefon:

Akceptuję regulamin usług dla agencji.`;

const mailto = (plan: string) =>
  `mailto:${owner.email}?subject=${encodeURIComponent(`Zamówienie: pakiet ${plan}`)}&body=${encodeURIComponent(
    ORDER_BODY.replace("Standard / Premium", plan),
  )}`;

const FAQ: [string, string][] = [
  ["Czy wpis w porównywarce jest płatny?", "Nie. Podstawowy wpis jest i pozostanie bezpłatny. Abonament daje tylko dodatkowe wyróżnienie."],
  ["Czy płacąc, mogę mieć lepsze stawki lub usunąć opinię?", "Nie. Opłata nie zmienia prezentowanych stawek, warunków, opinii ani kolejności ofert. Jedyny wyjątek to oferta promowana w pakiecie Premium – zawsze wyraźnie oznaczona."],
  ["Jak wygląda okres próbny?", "Pierwsze 20 agencji korzysta z wybranego pakietu 30 dni bezpłatnie. 7 dni przed końcem przypominamy e-mailem. Można zrezygnować bez kosztów."],
  ["Co to jest cena założycielska?", "Pierwsze 20 agencji płaci o 30% mniej niż cena regularna – tak długo, jak abonament trwa bez przerwy."],
  ["Jak płacę?", "Przelewem z góry za miesiąc, po otrzymaniu rachunku e-mailem. Przy płatności za rok płacą Państwo za 10 miesięcy. Ceny są końcowe (usługodawca nie jest płatnikiem VAT)."],
  ["Jak zrezygnować?", "Wystarczy e-mail. Rezygnacja działa na koniec opłaconego miesiąca, a agencja zostaje w porównywarce w bezpłatnym pakiecie."],
];

export default function ForAgenciesPage() {
  return (
    <div className="agencies">
      <div className="eyebrow">Dla agencji</div>
      <h1>Cennik dla agencji</h1>
      <p className="lede">
        Porównywarkę przeglądają opiekunki, które szukają pracy w Niemczech. Podstawowy wpis jest bezpłatny.
        Agencje, które chcą się wyróżnić, wybierają abonament Standard albo Premium.
      </p>

      <div className="promo-banner">
        <b>Na start dla pierwszych 20 agencji:</b> 30 dni bezpłatnie, potem cena założycielska −30% na cały czas trwania
        abonamentu. Przy płatności za rok – płacą Państwo za 10 miesięcy.
      </div>

      <div className="plans">
        {PLANS.map((p) => (
          <section key={p.name} className={`plan${p.featured ? " featured" : ""}`}>
            {p.featured && <span className="plan-tag">Najwięcej widoczności</span>}
            <h2>{p.name}</h2>
            <div className="plan-price">
              <b className="num">{p.price}</b>
              {p.regular && <s className="num">{p.regular}</s>}
            </div>
            <p className="plan-note">{p.note}</p>
            <ul>
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            {p.regular ? (
              <a className={`btn ${p.featured ? "gold" : "primary"} plan-btn`} href={mailto(p.name)}>Zamów {p.name}</a>
            ) : (
              <Link className="btn plan-btn" href="/zglos-agencje">Zgłoś agencję bezpłatnie</Link>
            )}
          </section>
        ))}
      </div>

      <section className="howto">
        <h2>Jak zamówić</h2>
        <ol>
          <li>Kliknij „Zamów” przy wybranym pakiecie – otworzy się gotowy e-mail do uzupełnienia.</li>
          <li>Wpisz dane firmy (nazwa, NIP, adres, osoba kontaktowa) i wybierz płatność miesięczną albo roczną.</li>
          <li>Potwierdzimy zamówienie e-mailem i uruchomimy pakiet. Logo i link do formularza „Aplikuj” wystarczy przesłać w odpowiedzi.</li>
        </ol>
        <p className="note">
          Nie działa przycisk? Napisz na <a href={`mailto:${owner.email}`}>{owner.email}</a>. Pełne zasady:{" "}
          <Link href="/regulamin-agencji">regulamin usług dla agencji</Link>.
        </p>
      </section>

      <section className="faq">
        <h2>Najczęstsze pytania</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
