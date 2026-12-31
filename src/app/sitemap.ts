import { SITE_URL } from "@/lib/site";
import { listActiveJobs } from "@/lib/jobs";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const pages = ["", "/zlecenia", "/dodaj-zlecenie", "/zglos-agencje", "/lista-opiekunek", "/opiekunki", "/cennik", "/jak-tworzymy-ranking", "/regulamin", "/polityka-prywatnosci", "/regulamin-agencji"]
    .map((p) => ({ url: base + p }));
  const jobs = await listActiveJobs().catch(() => []);
  return [...pages, ...jobs.map((j) => ({ url: `${base}/zlecenia/${j.id}`, lastModified: j.createdOn }))];
}
