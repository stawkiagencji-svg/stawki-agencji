import Comparator from "@/components/Comparator";
import AskAgency from "@/components/AskAgency";
import ContractGuide from "@/components/ContractGuide";
import AboutAuthor from "@/components/AboutAuthor";
import { listPublishedOffers } from "@/lib/offers";
import { listPublishedReviews } from "@/lib/reviews";
import { activeJobCounts } from "@/lib/jobs";
import { pickAd } from "@/lib/ads";
import AdCard from "@/components/AdCard";
import { headers } from "next/headers";

// Oferty czytane przy każdym żądaniu, żeby zmiany z panelu były widoczne od razu.
export const dynamic = "force-dynamic";

export default async function Home() {
  const ua = (await headers()).get("user-agent") ?? "";
  const [offers, reviews, jobCounts, ad] = await Promise.all([
    listPublishedOffers(), listPublishedReviews(), activeJobCounts(), pickAd("home", ua),
  ]);
  return (
    <>
      <Comparator offers={offers} reviews={reviews} jobCounts={jobCounts} ad={ad ? <AdCard ad={ad} /> : null} />
      <AboutAuthor />
      <AskAgency />
      <ContractGuide />
    </>
  );
}
