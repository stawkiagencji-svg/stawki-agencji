import initialOffers from "../../db/offers.json";
import newOffers from "../../db/offers-new.json";
import { pool } from "./db";
import { createOffer } from "./offers";
import { SCHEMA } from "./schema";
import type { OfferInput } from "./types";

export async function setupDatabase(): Promise<void> {
  await pool.query(SCHEMA);
  const { rows } = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM offers");
  if (rows[0].n === 0) {
    for (const o of initialOffers as OfferInput[]) await createOffer(o);
    console.log(`Wczytano ${initialOffers.length} ofert startowych.`);
  }
  await addMissingOffers(newOffers as OfferInput[]);
}

/** Dopisuje agencje, których nazwy jeszcze nie ma w bazie. Istniejących wpisów nie zmienia. */
async function addMissingOffers(offers: OfferInput[]): Promise<void> {
  const { rows } = await pool.query<{ name: string }>("SELECT lower(name) AS name FROM offers");
  const known = new Set(rows.map((r) => r.name));
  let added = 0;
  for (const o of offers) {
    if (known.has(o.name.toLowerCase())) continue;
    await createOffer(o);
    known.add(o.name.toLowerCase());
    added++;
  }
  if (added) console.log(`Dodano ${added} nowych agencji.`);
}
