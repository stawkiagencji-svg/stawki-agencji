import { CONTRACTS, GERMAN, type ContractKey } from "@/lib/types";

export type AgencyOption = { id: number; name: string };
type Values = Record<string, string | boolean | number | null | undefined>;

/** Pola zlecenia wspólne dla formularza agencji i panelu. */
export default function JobFields({ agencies, v = {}, allowOther = true }: { agencies: AgencyOption[]; v?: Values; allowOther?: boolean }) {
  const s = (k: string) => (v[k] === null || v[k] === undefined ? "" : String(v[k]));
  const on = (k: string) => v[k] === true || v[k] === "on";
  return (
    <>
      <fieldset className="form">
        <legend className="full">Agencja</legend>
        <label>Agencja z porównywarki
          <select name="offerId" defaultValue={s("offerId")}>
            <option value="">{allowOther ? "— nie ma jej na liście —" : "— wybierz —"}</option>
            {agencies.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        {allowOther && (
          <label>…albo nazwa agencji<input type="text" name="agencyName" maxLength={120} defaultValue={s("agencyName")} /></label>
        )}
      </fieldset>

      <fieldset className="form">
        <legend className="full">Zlecenie</legend>
        <label className="full">Tytuł *
          <input type="text" name="title" required maxLength={140} placeholder="np. Opieka nad panią (82 l.), okolice Monachium" defaultValue={s("title")} />
        </label>
        <label>Miejscowość lub region *<input type="text" name="location" required maxLength={120} placeholder="np. Monachium, Bawaria" defaultValue={s("location")} /></label>
        <label>Termin wyjazdu<input type="date" name="startDate" defaultValue={s("startDate")} /></label>
        <label>Czas trwania<input type="text" name="duration" maxLength={80} placeholder="np. 8 tygodni, możliwa kontynuacja" defaultValue={s("duration")} /></label>
        <label>Wymagany niemiecki
          <select name="german" defaultValue={s("german")}>
            <option value="">— nie podano —</option>
            {GERMAN.map((g, i) => <option key={g} value={i}>{g}</option>)}
          </select>
        </label>
        <label>Stawka od (€ netto / mies.)<input type="number" name="payMin" min={0} step={10} defaultValue={s("payMin")} /></label>
        <label>Stawka do (€ netto / mies.)<input type="number" name="payMax" min={0} step={10} defaultValue={s("payMax")} /></label>
        <label className="full">O stawce
          <input type="text" name="payNote" maxLength={300} placeholder="np. + premia świąteczna 200 €, dojazd w cenie" defaultValue={s("payNote")} />
        </label>
        <label>Umowa
          <select name="contract" defaultValue={s("contract")}>
            <option value="">— nie podano —</option>
            {(Object.keys(CONTRACTS) as ContractKey[]).map((k) => <option key={k} value={k}>{CONTRACTS[k]}</option>)}
          </select>
        </label>
        <div className="row">
          <label className="chk"><input type="checkbox" name="travel" defaultChecked={on("travel")} /> Dojazd opłaca agencja</label>
          <label className="chk"><input type="checkbox" name="driving" defaultChecked={on("driving")} /> Wymagane prawo jazdy</label>
        </div>
      </fieldset>

      <fieldset className="form">
        <legend className="full">Opis</legend>
        <label className="full">Podopieczny *
          <textarea name="patient" maxLength={1200} placeholder="np. Pani Ingrid, 82 lata, porusza się z balkonikiem, lekka demencja, mieszka sama" defaultValue={s("patient")} />
        </label>
        <label className="full">Obowiązki
          <textarea name="duties" maxLength={1200} placeholder="np. pomoc w higienie, gotowanie, spacery, towarzystwo" defaultValue={s("duties")} />
        </label>
        <label className="full">Zakwaterowanie i czas wolny
          <textarea name="housing" maxLength={800} placeholder="np. własny pokój z łazienką, Wi-Fi, 2 godz. przerwy dziennie" defaultValue={s("housing")} />
        </label>
        <label className="full">Dodatkowe informacje<textarea name="description" maxLength={2000} defaultValue={s("description")} /></label>
        <label className="full">Link do formularza rekrutacji tego zlecenia
          <input type="url" name="applyUrl" placeholder="https:// (puste = ogólny formularz agencji)" defaultValue={s("applyUrl")} />
        </label>
        <label className="full">Kontakt do rekrutacji (publiczny)
          <input type="text" name="contact" maxLength={200} placeholder="np. tel. 500 000 000, rekrutacja@agencja.pl" defaultValue={s("contact")} />
        </label>
      </fieldset>
    </>
  );
}
