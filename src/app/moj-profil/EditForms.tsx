"use client";

import { useActionState, useState } from "react";
import CarerFields from "@/components/CarerFields";
import { saveProfile, uploadCv, type EditState } from "./actions";

const Message = ({ s }: { s: EditState }) => s.error
  ? <span className="msg err" role="alert">{s.error}</span> : s.ok ? <span className="msg" role="status">{s.ok}</span> : null;

export function EditProfile({ initial }: { initial: Record<string, string> }) {
  const [state, action, pending] = useActionState<EditState, FormData>(saveProfile, {});
  return (
    <form action={action} className="panel submitform" key={state.n ?? 0}>
      <CarerFields v={state.values ?? initial} />
      <div className="formactions">
        <button className="primary" type="submit" disabled={pending}>{pending ? "Zapisuję…" : "Zapisz zmiany"}</button>
        <Message s={state} />
      </div>
    </form>
  );
}

const MAX = 3 * 1024 * 1024;
export function UploadCv({ has }: { has: boolean }) {
  const [state, action, pending] = useActionState<EditState, FormData>(uploadCv, {});
  // Sprawdzamy rozmiar przed wysłaniem: zbyt duże żądanie serwer odrzuca bez czytelnego komunikatu.
  const [tooBig, setTooBig] = useState(false);
  return (
    <form action={action} className="linkform">
      <label>{has ? "Zmień CV" : "Dodaj CV"} (PDF, Word .docx, JPG lub PNG, do 3 MB)
        <input type="file" name="cv" required accept=".pdf,.docx,.jpg,.jpeg,.png" onChange={(e) => setTooBig((e.target.files?.[0]?.size ?? 0) > MAX)} />
      </label>
      <button type="submit" className="primary" disabled={pending || tooBig}>{pending ? "Wysyłam…" : "Wyślij CV"}</button>
      {tooBig ? <span className="msg err" role="alert">Plik jest za duży. Limit to 3 MB.</span> : <Message s={state} />}
    </form>
  );
}
