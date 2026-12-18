import type { Metadata } from "next";
import Link from "next/link";
import { listActiveJobs } from "@/lib/jobs";
import JobList from "./JobList";
import { pickAd } from "@/lib/ads";
import AdCard from "@/components/AdCard";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "Zlecenia dla opiekunek w Niemczech",
  description: "Aktualne zlecenia opieki nad seniorami w Niemczech od agencji z porównywarki: stawka, termin wyjazdu, wymagany niemiecki, opis podopiecznego.",
  alternates: { canonical: "/zlecenia" },
};
export const dynamic = "force-dynamic";

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ agencja?: string }> }) {
  const ua = (await headers()).get("user-agent") ?? "";
  const [jobs, ad] = await Promise.all([listActiveJobs(), pickAd("jobs", ua)]);
  const agency = Number((await searchParams).agencja) || null;
  return (
    <div className="jobspage">
      <div className="eyebrow">Oferty prosto od agencji</div>
      <h1>Aktualne zlecenia</h1>
      <p className="lede">
        Zlecenia dodają agencje z naszej porównywarki. Przed aplikowaniem sprawdź warunki agencji i opinie opiekunek.
        Przycisk „Aplikuj” prowadzi do formularza agencji – nie zbieramy Twoich danych.
      </p>
      {ad && <AdCard ad={ad} />}
      <JobList jobs={jobs} agency={agency} />
      <p className="note">
        Prowadzisz agencję? <Link href="/dodaj-zlecenie">Dodaj zlecenie</Link> – w pakiecie podstawowym 1 zlecenie bezpłatnie.
      </p>
    </div>
  );
}
