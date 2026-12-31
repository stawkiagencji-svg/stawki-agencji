import { EXPERIENCE, GERMAN_LEVELS } from "@/lib/waitlist-options";

/** Pola profilu wspólne dla zakładania i edycji. */
export default function CarerFields({ v, children }: { v: Record<string, string>; children?: React.ReactNode }) {
  const val = (k: string) => v[k] ?? "";
  return (
    <>
      <fieldset className="form">
        <legend className="full">Skrót profilu – widzą go wszyscy</legend>
        <label>Niemiecki *
          <select name="german" required defaultValue={val("german")}>
            <option value="">Wybierz</option>
            {GERMAN_LEVELS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Doświadczenie *
          <select name="experience" required defaultValue={val("experience")}>
            <option value="">Wybierz</option>
            {EXPERIENCE.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Mogę wyjechać od (puste = od zaraz)
          <input type="date" name="availableFrom" defaultValue={val("availableFrom")} />
        </label>
        <label className="chk"><input type="checkbox" name="driving" defaultChecked={val("driving") === "on"} /> Mam prawo jazdy</label>
      </fieldset>
      <fieldset className="form">
        <legend className="full">Ukryte – zobaczy tylko agencja, której pozwolisz</legend>
        <label>Imię *<input type="text" name="name" required maxLength={80} autoComplete="given-name" defaultValue={val("name")} /></label>
        <label>Telefon *<input type="tel" name="phone" required maxLength={30} autoComplete="tel" placeholder="np. 600 123 456" defaultValue={val("phone")} /></label>
        {children}
        <label className="full">Kilka słów o sobie
          <textarea name="about" maxLength={2000} rows={5} defaultValue={val("about")}
            placeholder="np. Od 4 lat opiekuję się seniorami, także z demencją. Lubię gotować. Szukam zleceń na 6–8 tygodni." />
        </label>
        <p className="note full">Nie wpisuj numeru PESEL, informacji o swoim zdrowiu ani nazwisk podopiecznych.</p>
      </fieldset>
    </>
  );
}
