import Comparator from "@/components/Comparator";
import AskAgency from "@/components/AskAgency";
import ContractGuide from "@/components/ContractGuide";
import { listPublishedOffers } from "@/lib/offers";
import { listPublishedReviews } from "@/lib/reviews";

// Oferty czytane przy każdym żądaniu, żeby zmiany z panelu były widoczne od razu.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [offers, reviews] = await Promise.all([listPublishedOffers(), listPublishedReviews()]);
  return (
    <>
      <Comparator offers={offers} reviews={reviews} />
      <AskAgency />
      <ContractGuide />
      <section className="agencyband">
        <div>
          <div className="eyebrow">Prowadzisz agencję?</div>
          <h2>Dodaj logo i przycisk „Aplikuj” – od 104 zł miesięcznie</h2>
          <p>Podstawowy wpis jest bezpłatny. Pierwsze 20 agencji: 30 dni za darmo.</p>
        </div>
        <a className="btn gold" href="/dla-agencji">Zobacz cennik</a>
      </section>
    </>
  );
}
