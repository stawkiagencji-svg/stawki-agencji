"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { jobPay, plDate } from "@/lib/jobformat";
import type { Job } from "@/lib/jobs";
import { GERMAN } from "@/lib/types";

export function JobCard({ j }: { j: Job }) {
  const pay = jobPay(j);
  return (
    <article className={`jobcard${j.featured ? " featured" : ""}`}>
      <div className="jobhead">
        {j.agencyLogo ? <img src={j.agencyLogo} alt="" className="joblogo" width={44} height={44} /> : <div className="joblogo ph">{j.agencyName.slice(0, 1)}</div>}
        <div>
          {j.featured && <span className="chip promo">Wyróżnione</span>}
          <h2><Link href={`/zlecenia/${j.id}`}>{j.title}</Link></h2>
          <div className="meta">{j.agencyName} · {j.location}</div>
        </div>
        {pay && <div className="jobpay">{pay}<small>netto / mies.</small></div>}
      </div>
      <ul className="chips">
        {j.startDate && <li className="chip">Wyjazd: {plDate(j.startDate)}</li>}
        {j.duration && <li className="chip">{j.duration}</li>}
        {j.german !== null && <li className="chip">Niemiecki: {GERMAN[j.german]}</li>}
        {j.travel && <li className="chip ok">Dojazd opłacony</li>}
        <li className={`chip ${j.driving ? "no" : "ok"}`}>{j.driving ? "Wymagane prawo jazdy" : "Bez prawa jazdy"}</li>
      </ul>
      <p className="jobdesc">{(j.patient || j.description).slice(0, 220)}{(j.patient || j.description).length > 220 ? "…" : ""}</p>
      <div className="jobactions">
        <Link className="btn ghost" href={`/zlecenia/${j.id}`}>Szczegóły</Link>
        <a className="btn primary" href={`/aplikuj-zlecenie/${j.id}`} rel="nofollow noopener" target="_blank">Aplikuj</a>
      </div>
    </article>
  );
}

export default function JobList({ jobs, agency }: { jobs: Job[]; agency: number | null }) {
  const [q, setQ] = useState("");
  const [minPay, setMinPay] = useState("");
  const [german, setGerman] = useState("");
  const [noDriving, setNoDriving] = useState(false);
  const [agencyId, setAgencyId] = useState(agency);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return jobs.filter((j) =>
      (!agencyId || j.offerId === agencyId) &&
      (!s || [j.title, j.location, j.agencyName, j.patient, j.description].join(" ").toLowerCase().includes(s)) &&
      (!minPay || (j.payMax ?? j.payMin ?? 0) >= Number(minPay)) &&
      (german === "" || j.german === null || j.german <= Number(german)) &&
      (!noDriving || !j.driving));
  }, [jobs, q, minPay, german, noDriving, agencyId]);

  const agencyName = agencyId ? jobs.find((j) => j.offerId === agencyId)?.agencyName : null;

  if (jobs.length === 0) {
    return <div className="panel"><p>Na razie nie ma aktywnych zleceń. Zajrzyj wkrótce – agencje właśnie je dodają.</p></div>;
  }
  return (
    <>
      <div className="panel jobfilters">
        <label>Szukaj<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="miasto, agencja, opis…" /></label>
        <label>Stawka co najmniej (€)<input type="number" min={0} step={100} value={minPay} onChange={(e) => setMinPay(e.target.value)} /></label>
        <label>Mój niemiecki
          <select value={german} onChange={(e) => setGerman(e.target.value)}>
            <option value="">Dowolny</option>
            {GERMAN.map((g, i) => <option key={g} value={i}>{g}</option>)}
          </select>
        </label>
        <label className="chk"><input type="checkbox" checked={noDriving} onChange={(e) => setNoDriving(e.target.checked)} /> Bez prawa jazdy</label>
      </div>
      {agencyName && (
        <p className="note">Zlecenia agencji <strong>{agencyName}</strong>. <button type="button" className="linkbtn" onClick={() => setAgencyId(null)}>Pokaż wszystkie</button></p>
      )}
      <p className="meta">{shown.length} {shown.length === 1 ? "zlecenie" : shown.length % 10 >= 2 && shown.length % 10 <= 4 && (shown.length % 100 < 10 || shown.length % 100 >= 20) ? "zlecenia" : "zleceń"}</p>
      <div className="joblist">
        {shown.map((j) => <JobCard key={j.id} j={j} />)}
      </div>
    </>
  );
}
