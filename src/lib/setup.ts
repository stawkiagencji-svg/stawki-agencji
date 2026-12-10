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
  await applyRenames();
  await addMissingOffers(newOffers as OfferInput[]);
}

/** Zmiany nazw agencji już zapisanych w bazie (stara nazwa → nowa). Uzupełnia też pustą stronę www. */
const RENAMES: { from: string; to: string; website?: string }[] = [
  { from: "PRM Opieka (Renata Pałyska)", to: "PRM Partner", website: "https://prmpartner.pl/prywatne-uslugi-opiekuncze/" },
];

async function applyRenames(): Promise<void> {
  for (const r of RENAMES) {
    await pool.query(
      `UPDATE offers SET name = $2, website = CASE WHEN website = '' THEN $3 ELSE website END
       WHERE lower(name) = lower($1) AND NOT EXISTS (SELECT 1 FROM offers WHERE lower(name) = lower($2))`,
      [r.from, r.to, r.website ?? ""],
    );
  }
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
