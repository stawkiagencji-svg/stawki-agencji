"use client";

import Link from "next/link";
import { useActionState } from "react";
import CarerFields from "@/components/CarerFields";
import { createProfile, type ProfileState } from "./actions";

export default function ProfileForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(createProfile, {});
  const v = state.values ?? {};
  if (state.ok) {
    return (
      <div className="panel thanks" role="status">
        <h2>Jeszcze jeden krok: sprawdź e-mail</h2>
        <p>Wysłaliśmy Ci link do profilu. Kliknij go, dodaj CV, jeśli chcesz, i naciśnij „Pokaż mój profil agencjom”. Do tego czasu nikt go nie widzi.</p>
        <p className="note">Nie ma wiadomości po kilku minutach? Sprawdź spam albo <Link href="/moj-profil">wyślij link ponownie</Link>.</p>
      </div>
    );
  }
  return (
    <form action={action} className="panel submitform" key={state.n ?? 0}>
      <input type="hidden" name="t" value={token} />
      <div className="hp" aria-hidden="true"><label>Strona firmy<input type="text" name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      <CarerFields v={v}>
        <label className="full">E-mail * (wyślemy na niego link do profilu i prośby agencji)
          <input type="email" name="email" required maxLength={200} autoComplete="email" defaultValue={v.email ?? ""} />
        </label>
      </CarerFields>
      <fieldset className="form">
        <label className="chk full"><input type="checkbox" name="adult" required defaultChecked={v.adult === "on"} /><span>Mam ukończone 18 lat, a podane informacje są prawdziwe. *</span></label>
        <label className="chk full">
          <input type="checkbox" name="consent" required defaultChecked={v.consent === "on"} />
          <span>Zgadzam się, żeby Stawki Agencji prowadziły mój profil: pokazywały publicznie jego skrót bez imienia i kontaktu oraz przysyłały mi
            prośby agencji. Imię, telefon, e-mail, opis i CV zobaczy tylko agencja, na którą zgodzę się osobno. Zgodę mogę w każdej chwili wycofać,
            usuwając profil. <Link href="/polityka-prywatnosci">Polityka prywatności</Link>, <Link href="/regulamin">regulamin</Link>. *</span>
        </label>
      </fieldset>
      <div className="formactions">
        <button className="primary" type="submit" disabled={pending}>{pending ? "Zapisuję…" : "Załóż profil"}</button>
        {state.error && <span className="msg err" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}
