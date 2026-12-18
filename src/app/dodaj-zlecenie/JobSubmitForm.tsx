"use client";

import Link from "next/link";
import { useActionState } from "react";
import JobFields, { type AgencyOption } from "@/components/JobFields";
import { submitJob, type JobSubmitState } from "./actions";

export default function JobSubmitForm({ token, agencies }: { token: string; agencies: AgencyOption[] }) {
  const [state, action, pending] = useActionState<JobSubmitState, FormData>(submitJob, {});
  const v = state.values ?? {};

  if (state.ok) {
    return (
      <div className="panel thanks" role="status">
        <h2>Dziękujemy! Zlecenie czeka na sprawdzenie.</h2>
        <p>Zwykle publikujemy je w ciągu 1–2 dni roboczych. Jeśli coś będzie niejasne, napiszemy na podany e-mail.</p>
        <p><Link className="btn primary" href="/zlecenia">Zobacz zlecenia</Link></p>
      </div>
    );
  }

  return (
    <form action={action} className="panel submitform" key={state.n ?? 0}>
      <input type="hidden" name="t" value={token} />
      <div className="hp" aria-hidden="true">
        <label>Strona firmy<input type="text" name="company_url" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <JobFields agencies={agencies} v={v} />
      <fieldset className="form">
        <legend className="full">Kontakt z nami</legend>
        <label className="full">E-mail agencji * (nie publikujemy go)
          <input type="email" name="email" required autoComplete="email" maxLength={200} defaultValue={String(v.email ?? "")} />
        </label>
        <label className="chk full">
          <input type="checkbox" name="consent" required defaultChecked={v.consent === "on"} />
          <span>Zgadzam się na kontakt w sprawie zlecenia na podany e-mail. Zasady opisuje{" "}
            <Link href="/polityka-prywatnosci">polityka prywatności</Link>. *</span>
        </label>
        <label className="chk full">
          <input type="checkbox" name="truthful" required defaultChecked={v.truthful === "on"} />
          <span>Reprezentuję agencję, zlecenie jest prawdziwe i aktualne, a jego treść jest zgodna z{" "}
            <Link href="/regulamin-agencji">regulaminem dla agencji</Link>. *</span>
        </label>
      </fieldset>
      <div className="formactions">
        <button className="primary" type="submit" disabled={pending}>{pending ? "Wysyłam…" : "Wyślij zlecenie"}</button>
        {state.error && <span className="msg err" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}
