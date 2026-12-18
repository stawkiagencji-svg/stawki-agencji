"use client";

import Link from "next/link";
import { useActionState } from "react";
import JobFields, { type AgencyOption } from "@/components/JobFields";
import type { AdminJob } from "@/lib/jobs";
import { saveJob, type JobFormState } from "./actions";

export default function JobForm({ job, agencies }: { job: AdminJob | null; agencies: AgencyOption[] }) {
  const [state, action, pending] = useActionState<JobFormState, FormData>(saveJob, {});
  const v: Record<string, string | boolean | number | null> = state.values ?? (job ? { ...job } : { published: true });
  const on = (k: string) => v[k] === true || v[k] === "on";
  return (
    <section className="panel">
      <h2>{job ? `Edytuj zlecenie: ${job.title}` : "Dodaj zlecenie"}</h2>
      {job?.origin === "form" && (
        <p className="note">Zgłoszenie z formularza{job.submitterEmail && <> · <a href={`mailto:${job.submitterEmail}`}>{job.submitterEmail}</a></>}.
          {!job.offerId && " Agencji nie ma w porównywarce: dodaj ją najpierw w panelu ofert, potem wybierz z listy."}</p>
      )}
      <form action={action} className="submitform" key={`${job?.id ?? "new"}-${state.n ?? 0}`}>
        {job && <input type="hidden" name="id" value={job.id} />}
        <JobFields agencies={agencies} v={v} />
        <fieldset className="form">
          <legend className="full">Publikacja</legend>
          <label className="chk"><input type="checkbox" name="published" defaultChecked={on("published")} /> Opublikowane</label>
          <label className="chk"><input type="checkbox" name="featured" defaultChecked={on("featured")} /> Wyróżnione (Premium)</label>
          <label>Ważne do (puste = 30 dni od publikacji)<input type="date" name="expiresOn" defaultValue={String(v.expiresOn ?? "")} /></label>
        </fieldset>
        <div className="formactions">
          <button className="primary" type="submit" disabled={pending}>{pending ? "Zapisuję…" : "Zapisz zlecenie"}</button>
          {job && <Link className="btn ghost" href="/admin/zlecenia">Anuluj</Link>}
          {state.error && <span className="msg err" role="alert">{state.error}</span>}
        </div>
      </form>
    </section>
  );
}
