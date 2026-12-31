import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { formToken } from "@/lib/formguard";
import { profilesOpen } from "@/lib/settings";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = {
  title: "Załóż profil opiekunki",
  description: "Załóż bezpłatny profil opiekunki. Agencje zobaczą tylko skrót, a telefon i CV dostanie wyłącznie agencja, której pozwolisz.",
};
export const dynamic = "force-dynamic";

export default async function CreateProfilePage() {
  if (!(await profilesOpen())) redirect("/lista-opiekunek");
  return (
    <div className="submitpage">
      <div className="eyebrow">Dla opiekunek – zawsze za darmo</div>
      <h1>Załóż swój profil</h1>
      <p className="lede">Nie jesteśmy agencją pracy. Profil pomaga agencjom Cię znaleźć, a o kontakcie decydujesz Ty.</p>
      <ol className="steps">
        <li><b>Wypełnij formularz.</b> Wyślemy Ci link do profilu. Hasło nie jest potrzebne.</li>
        <li><b>Agencja widzi tylko skrót:</b> niemiecki, doświadczenie, termin wyjazdu i prawo jazdy.</li>
        <li><b>Agencja prosi o kontakt.</b> Dostajesz wiadomość, która to agencja, i klikasz „Zgadzam się” albo „Nie”.</li>
        <li><b>Dopiero po Twojej zgodzie</b> ta jedna agencja zobaczy telefon, opis i CV.</li>
      </ol>
      <p className="note" style={{ marginBottom: 16 }}>Masz już profil? <Link href="/moj-profil">Wejdź do niego</Link>.</p>
      <ProfileForm token={formToken()} />
    </div>
  );
}
