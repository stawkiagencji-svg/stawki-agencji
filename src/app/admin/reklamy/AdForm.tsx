"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AD_THEMES, type AdTheme } from "@/lib/adtypes";
import type { AdminAd } from "@/lib/ads";
import { saveAdAction, type AdFormState } from "./actions";

export default function AdForm({ ad, agencies }: { ad: AdminAd | null; agencies: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<AdFormState, FormData>(saveAdAction, {});
  const sv = state.values;
  const val = (k: string, fb?: string | number) => (sv ? sv[k] ?? "" : String(fb ?? ""));
  const on = (k: string, fb: boolean) => (sv ? sv[k] === "on" : fb);
  return (
    <section className="panel">
      <h2>{ad ? "Edytuj reklamę" : "Nowa reklama agencji"}</h2>
      <p className="note">
        Hasło krótkie i konkretne (do 70 znaków), tekst do 180 znaków. Zdjęcie poziome, najlepiej 1200×630, do 500 KB –
        tylko takie, do którego agencja ma prawa (najlepiej jej własne). Bez obietnic, których agencja nie spełnia.
      </p>
      <form action={action} className="form" key={`${ad?.id ?? "new"}-${state.n ?? 0}`}>
        {ad && <input type="hidden" name="id" value={ad.id} />}
        <label>Agencja
          <select name="offerId" required defaultValue={val("offerId", ad?.offerId)}>
            <option value="">— wybierz —</option>
            {agencies.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <label>Wygląd
          <select name="theme" defaultValue={val("theme", ad?.theme ?? "navy")}>
            {(Object.keys(AD_THEMES) as AdTheme[]).map((t) => <option key={t} value={t}>{AD_THEMES[t]}</option>)}
          </select>
        </label>
        <label className="full">Hasło *
          <input type="text" name="headline" required maxLength={70} placeholder="np. Zlecenia od 2 400 € netto, dojazd w cenie" defaultValue={val("headline", ad?.headline)} />
        </label>
        <label className="full">Tekst
          <textarea name="body" maxLength={180} placeholder="np. Polska koordynatorka 24/7, umowa zlecenie z ZUS od średniej krajowej. Wyjazdy od stycznia." defaultValue={val("body", ad?.body)} />
        </label>
        <label>Przycisk<input type="text" name="cta" maxLength={28} placeholder="Zobacz ofertę" defaultValue={val("cta", ad?.cta)} /></label>
        <label>Link (puste = strona agencji)
          <input type="text" name="url" placeholder="https://… albo /zlecenia?agencja=…" defaultValue={val("url", ad?.url)} />
        </label>
        <label>Zdjęcie (PNG, JPG, WEBP)<input type="file" name="image" accept="image/png,image/jpeg,image/webp" /></label>
        {ad?.hasImage && <label className="chk"><input type="checkbox" name="removeImage" /> Usuń obecne zdjęcie</label>}
        <label>Start (puste = od razu)<input type="date" name="startsOn" defaultValue={val("startsOn", ad?.startsOn)} /></label>
        <label>Koniec (puste = bez końca)<input type="date" name="endsOn" defaultValue={val("endsOn", ad?.endsOn)} /></label>
        <div className="full row">
          <label className="chk"><input type="checkbox" name="onHome" defaultChecked={on("onHome", ad?.onHome ?? true)} /> Strona główna (po 3. agencji)</label>
          <label className="chk"><input type="checkbox" name="onJobs" defaultChecked={on("onJobs", ad?.onJobs ?? true)} /> Zakładka „Zlecenia”</label>
          <label className="chk"><input type="checkbox" name="published" defaultChecked={on("published", ad?.published ?? false)} /> Opublikowana</label>
        </div>
        <label className="full">Notatki (niewidoczne, np. akceptacja agencji z dnia…)
          <textarea name="notes" maxLength={1000} defaultValue={val("notes", ad?.notes)} />
        </label>
        <div className="formactions full">
          <button className="primary" type="submit" disabled={pending}>{pending ? "Zapisuję…" : "Zapisz i pokaż podgląd"}</button>
          {ad && <Link className="btn ghost" href="/admin/reklamy">Nowa reklama</Link>}
          {state.error && <span className="msg err" role="alert">{state.error}</span>}
        </div>
      </form>
    </section>
  );
}
