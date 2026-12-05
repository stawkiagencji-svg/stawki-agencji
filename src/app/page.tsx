import Comparator from "@/components/Comparator";
import AskAgency from "@/components/AskAgency";
import ContractGuide from "@/components/ContractGuide";
import AboutAuthor from "@/components/AboutAuthor";
import { listPublishedOffers } from "@/lib/offers";
import { listPublishedReviews } from "@/lib/reviews";

// Oferty czytane przy każdym żądaniu, żeby zmiany z panelu były widoczne od razu.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [offers, reviews] = await Promise.all([listPublishedOffers(), listPublishedReviews()]);
  return (
    <>
      <Comparator offers={offers} reviews={reviews} />
      <AboutAuthor />
      <AskAgency />
      <ContractGuide />
    </>
  );
}
