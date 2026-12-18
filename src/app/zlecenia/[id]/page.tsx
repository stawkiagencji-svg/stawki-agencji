import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveJob } from "@/lib/jobs";
import { jobPay, plDate } from "@/lib/jobformat";
import { CONTRACTS, GERMAN } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? getActiveJob(id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const j = await load(params);
  if (!j) return { title: "Zlecenie nieaktualne", robots: { index: false } };
  const pay = jobPay(j);
  return {
    title: `${j.title} – ${j.agencyName}`,
    description: `${j.location}${pay ? `, ${pay} netto/mies.` : ""}${j.startDate ? `, wyjazd ${plDate(j.startDate)}` : ""}. ${(j.patient || j.description).slice(0, 120)}`,
    alternates: { canonical: `/zlecenia/${j.id}` },
  };
}

export default async function JobPage({ params }: Props) {
  const j = await load(params);
  if (!j) notFound();
  const pay = jobPay(j);
  const rows: [string, string | null][] = [
    ["Agencja", j.agencyName],
    ["Miejsce", j.location],
    ["Stawka", pay ? `${pay} netto miesięcznie` : null],
    ["O stawce", j.payNote || null],
    ["Termin wyjazdu", j.startDate ? plDate(j.startDate) : null],
    ["Czas trwania", j.duration || null],
    ["Wymagany niemiecki", j.german !== null ? GERMAN[j.german] : null],
    ["Umowa", j.contract ? CONTRACTS[j.contract] : null],
    ["Dojazd", j.travel ? "Opłacony przez agencję" : null],
    ["Prawo jazdy", j.driving ? "Wymagane" : "Niewymagane"],
    ["Kontakt", j.contact || null],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: j.title,
    description: [j.patient, j.duties, j.housing, j.description].filter(Boolean).join("\n\n"),
    datePosted: j.createdOn,
    validThrough: j.expiresOn ? `${j.expiresOn}T23:59:59+01:00` : undefined,
    employmentType: "CONTRACTOR",
    hiringOrganization: { "@type": "Organization", name: j.agencyName, ...(j.agencyWebsite ? { sameAs: j.agencyWebsite } : {}) },
    jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.location, addressCountry: "DE" } },
    ...(j.payMin !== null || j.payMax !== null ? {
      baseSalary: {
        "@type": "MonetaryAmount", currency: "EUR",
        value: { "@type": "QuantitativeValue", unitText: "MONTH", minValue: j.payMin ?? j.payMax, maxValue: j.payMax ?? j.payMin },
      },
    } : {}),
  };
  return (
    <div className="jobpage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <p className="meta"><Link href="/zlecenia">← Wszystkie zlecenia</Link></p>
      <div className="jobhead">
        {j.agencyLogo ? <img src={j.agencyLogo} alt="" className="joblogo" width={56} height={56} /> : <div className="joblogo ph">{j.agencyName.slice(0, 1)}</div>}
        <div>
          {j.featured && <span className="chip promo">Wyróżnione</span>}
          <h1>{j.title}</h1>
          <div className="meta">{j.agencyName} · {j.location} · dodano {plDate(j.createdOn)}</div>
        </div>
      </div>
      <div className="panel">
        {pay && <div className="paybig">{pay}<small> netto / mies.</small></div>}
        <dl className="jobdl">
          {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div className="jobactions">
          <a className="btn primary" href={`/aplikuj-zlecenie/${j.id}`} rel="nofollow noopener" target="_blank">Aplikuj w agencji</a>
          {j.offerId && <Link className="btn ghost" href={`/#oferta-${j.offerId}`}>Warunki i opinie o agencji</Link>}
        </div>
      </div>
      {([["Podopieczny", j.patient], ["Obowiązki", j.duties], ["Zakwaterowanie i czas wolny", j.housing], ["Opis zlecenia", j.description]] as const)
        .filter(([, v]) => v).map(([h, v]) => (
          <section className="prose" key={h}><h2>{h}</h2>{v.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</section>
        ))}
      <p className="note">
        Zlecenie dodała agencja i to ona odpowiada za jego treść. Ważne do {plDate(j.expiresOn)}.
        Zobacz, <Link href="/jak-tworzymy-ranking">jak sprawdzamy agencje</Link>.
      </p>
    </div>
  );
}
