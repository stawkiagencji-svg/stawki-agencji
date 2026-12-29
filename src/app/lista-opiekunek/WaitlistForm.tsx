"use client";

import Link from "next/link";
import { useActionState } from "react";
import { EXPERIENCE, GERMAN_LEVELS } from "@/lib/waitlist-options";
import { joinWaitlist, type WaitlistState } from "./actions";

export default function WaitlistForm({ token, source }: { token: string; source: string }) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, {});
  const val = (k: string) => state.values?.[k] ?? "";

  if (state.ok) {
    return (
      <div className="panel thanks" role="status">
        <h2>Dziękujemy, jesteś na liście!</h2>
        <p>Gdy uruchomimy profile opiekunek, damy Ci znać jako jednej z pierwszych. Do tego czasu możesz porównywać agencje.</p>
        <p><Link className="btn primary" href="/">Przejdź do porównywarki</Link></p>
      </div>
    );
  }

  return (
    <form action={action} className="panel submitform" key={state.n ?? 0}>
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="zrodlo" value={source} />
      <div className="hp" aria-hidden="true">
        <label>Strona firmy<input type="text" name="company_url" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <fieldset className="form">
        <legend className="full">Jak możemy się z Tobą skontaktować?</legend>
        <label className="full">Imię *<input type="text" name="name" required maxLength={80} autoComplete="given-name" defaultValue={val("name")} /></label>
        <label>Telefon<input type="tel" name="phone" maxLength={30} autoComplete="tel" placeholder="np. 600 123 456" defaultValue={val("phone")} /></label>
        <label>E-mail<input type="email" name="email" maxLength={200} autoComplete="email" defaultValue={val("email")} /></label>
        <p className="note full">Wystarczy telefon albo e-mail.</p>
      </fieldset>

      <fieldset className="form">
        <legend className="full">Kilka słów o Tobie (opcjonalnie)</legend>
        <label>Niemiecki
          <select name="german" defaultValue={val("german")}>
            <option value="">Wybierz</option>
            {GERMAN_LEVELS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Doświadczenie jako opiekunka
          <select name="experience" defaultValue={val("experience")}>
            <option value="">Wybierz</option>
            {EXPERIENCE.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label className="full">Kiedy możesz wyjechać?
          <input type="text" name="available" maxLength={60} placeholder="np. od lutego 2027" defaultValue={val("available")} />
        </label>
        <label className="full">Uwagi
          <textarea name="note" maxLength={500} rows={3} placeholder="np. szukam zlecenia na 6 tygodni, mam prawo jazdy" defaultValue={val("note")} />
        </label>
        <p className="note full">Nie wpisuj tu informacji o swoim zdrowiu ani numeru PESEL.</p>
      </fieldset>

      <fieldset className="form">
      <label className="chk full">
        <input type="checkbox" name="consent" required defaultChecked={val("consent") === "on"} />
        <span>
          Zgadzam się, żeby Stawki Agencji skontaktowały się ze mną telefonicznie lub mailowo w sprawie uruchomienia profili
          opiekunek. Moich danych nie przekażecie agencjom bez mojej osobnej zgody. Zgodę mogę w każdej chwili wycofać.{" "}
          <Link href="/polityka-prywatnosci">Polityka prywatności</Link>
        </span>
      </label>
      </fieldset>

      <div className="formactions">
        <button className="primary" type="submit" disabled={pending}>{pending ? "Zapisuję…" : "Zapisz mnie na listę"}</button>
        {state.error && <span className="msg err" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}
