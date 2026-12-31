"use client";

import { useActionState } from "react";
import { askForContact, type AskState } from "./actions";

export default function AskForm({ carerId }: { carerId: number }) {
  const [state, action, pending] = useActionState<AskState, FormData>(askForContact, {});
  if (state.ok) return <p className="msg" role="status">Prośba wysłana. Damy znać e-mailem, gdy opiekunka się zgodzi.</p>;
  return (
    <details className="ask-contact">
      <summary className="btn primary">Poproś o kontakt</summary>
      <form action={action}>
        <input type="hidden" name="carerId" value={carerId} />
        <label>Wiadomość do opiekunki (opcjonalnie)
          <textarea name="message" maxLength={500} placeholder="np. Mamy zlecenie pod Monachium od 1 lutego, 2 200 € netto, dojazd opłacony." />
        </label>
        <div className="formactions">
          <button type="submit" className="primary" disabled={pending}>{pending ? "Wysyłam…" : "Wyślij prośbę"}</button>
          {state.error && <span className="msg err" role="alert">{state.error}</span>}
        </div>
      </form>
    </details>
  );
}
