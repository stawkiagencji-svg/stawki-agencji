"use client";

import { useActionState } from "react";

export type LinkState = { ok?: boolean; error?: string };

/** Formularz „wyślij mi link do wejścia” – wspólny dla opiekunek i agencji. */
export default function LinkForm({ action, token }: { action: (s: LinkState, f: FormData) => Promise<LinkState>; token: string }) {
  const [state, submit, pending] = useActionState<LinkState, FormData>(action, {});
  if (state.ok) return <p className="msg" role="status">Jeśli ten adres jest u nas zapisany, za chwilę dostaniesz link. Sprawdź też folder ze spamem.</p>;
  return (
    <form action={submit} className="linkform">
      <input type="hidden" name="t" value={token} />
      <div className="hp" aria-hidden="true"><label>Strona firmy<input type="text" name="company_url" tabIndex={-1} autoComplete="off" /></label></div>
      <label>Twój e-mail<input type="email" name="email" required maxLength={200} autoComplete="email" /></label>
      <button className="primary" type="submit" disabled={pending}>{pending ? "Wysyłam…" : "Wyślij mi link"}</button>
      {state.error && <span className="msg err" role="alert">{state.error}</span>}
    </form>
  );
}
