import type { Metadata } from "next";
import Link from "next/link";
import { sign } from "@/lib/auth";
import { listAgencyOptions } from "@/lib/jobs";
import { JOB_DAYS } from "@/lib/packages";
import JobSubmitForm from "./JobSubmitForm";

export const metadata: Metadata = {
  title: "Dodaj zlecenie dla opiekunek",
  description: "Agencja opieki? Dodaj zlecenie do zakładki „Zlecenia” w Stawki Agencji. W pakiecie podstawowym 1 aktywne zlecenie bezpłatnie.",
};
export const dynamic = "force-dynamic";

export default async function AddJobPage() {
  const agencies = await listAgencyOptions();
  const ts = String(Date.now());
  return (
    <div className="submitpage">
      <div className="eyebrow">Dla agencji</div>
      <h1>Dodaj zlecenie</h1>
      <p className="lede">
        Opisz zlecenie, a pokażemy je opiekunkom w zakładce <Link href="/zlecenia">„Zlecenia”</Link> i przy Twojej agencji
        w porównywarce. Każde zlecenie sprawdzamy przed publikacją. Jest widoczne przez {JOB_DAYS} dni, potem można je przedłużyć.
      </p>
      <ul className="planlimits">
        <li><b>Podstawowy (bezpłatnie)</b> – 1 aktywne zlecenie</li>
        <li><b>Standard</b> – do 5 aktywnych zleceń</li>
        <li><b>Premium</b> – bez limitu, wyróżnione na górze listy</li>
      </ul>
      <p className="note">Szczegóły pakietów: <Link href="/cennik">cennik dla agencji</Link>.</p>
      <JobSubmitForm token={`${ts}.${sign("form:" + ts)}`} agencies={agencies.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
