import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sign } from "@/lib/auth";
import { profilesEnabled } from "@/lib/settings";
import WaitlistForm from "./WaitlistForm";

export const metadata: Metadata = {
  title: "Lista opiekunek – profile już wkrótce",
  description: "Zapisz się na listę i jako jedna z pierwszych załóż profil opiekunki na stawkiagencji.pl. Agencje same zgłoszą się z ofertami. Zawsze za darmo.",
};
export const dynamic = "force-dynamic";

export default async function WaitlistPage({ searchParams }: { searchParams: Promise<{ z?: string; utm_source?: string }> }) {
  // Po uruchomieniu profili ten adres (także z postów na Facebooku) prowadzi od razu do zakładania profilu.
  if (await profilesEnabled()) redirect("/profil-opiekunki");
  const sp = await searchParams;
  const source = String(sp.z || sp.utm_source || "").replace(/[^\w-]/g, "").slice(0, 40);
  const ts = String(Date.now());
  return (
    <div className="submitpage">
      <div className="eyebrow">Wkrótce na stawkiagencji.pl</div>
      <h1>Twój profil opiekunki</h1>
      <p className="lede">
        Przygotowujemy profile opiekunek: wpiszesz raz swoje doświadczenie, poziom niemieckiego i termin wyjazdu,
        a agencje same zgłoszą się do Ciebie z ofertami. Twój telefon zobaczy tylko agencja, której na to pozwolisz.
        Dla opiekunek zawsze za darmo.
      </p>
      <p className="lede">Zapisz się na listę, a damy Ci znać, gdy ruszymy.</p>
      <WaitlistForm token={`${ts}.${sign("form:" + ts)}`} source={source} />
    </div>
  );
}
