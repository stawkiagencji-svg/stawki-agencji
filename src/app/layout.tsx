import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Source_Sans_3, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorker from "@/components/ServiceWorker";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], weight: ["600", "800"], variable: "--font-display" });
const body = Source_Sans_3({ subsets: ["latin", "latin-ext"], weight: ["400", "600", "700"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["500"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Stawki Agencji – porównaj stawki agencji opiekuńczych w Niemczech", template: "%s · Stawki Agencji" },
  description:
    "Porównaj polskie agencje delegujące opiekunki osób starszych do Niemiec: formy umów, wypłaty netto, turnusy, zwrot za dojazd i wymagany niemiecki.",
  openGraph: { type: "website", locale: "pl_PL" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#2448b8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <ServiceWorker />
        <Analytics />
        <header className="brandbar">
          <div className="brandbar-in">
            <Link href="/" className="brand">
              <img src="/icons/icon-192.png" alt="" width={32} height={32} />
              <span>Stawki <b>Agencji</b></span>
            </Link>
            <nav className="brandbar-nav" aria-label="Główne">
              <Link href="/zlecenia" className="brandbar-link">Zlecenia</Link>
              <Link href="/cennik" className="brandbar-link">Dla agencji</Link>
            </nav>
          </div>
        </header>
        <div className="wrap">
          {children}
        </div>
        <footer className="site">
          <div className="site-in">
            <nav aria-label="Informacje">
              <Link href="/zlecenia">Zlecenia</Link>
              <Link href="/dodaj-zlecenie">Dodaj zlecenie</Link>
              <Link href="/zglos-agencje">Zgłoś agencję</Link>
              <Link href="/opiekunki">Profile opiekunek</Link>
              <Link href="/lista-opiekunek">Dla opiekunek</Link>
              <Link href="/moj-profil">Mój profil</Link>
              <Link href="/panel-agencji">Panel agencji</Link>
              <Link href="/cennik">Cennik dla agencji</Link>
              <Link href="/jak-tworzymy-ranking">Jak tworzymy ranking</Link>
              <Link href="/regulamin">Regulamin</Link>
              <Link href="/polityka-prywatnosci">Polityka prywatności</Link>
              <Link href="/regulamin-agencji">Regulamin dla agencji</Link>
            </nav>
            <p>Dane mają charakter informacyjny i nie stanowią oferty pracy. Zawsze potwierdź warunki bezpośrednio u agencji.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
