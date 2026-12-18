import { pool } from "./db";
import { monthKey } from "./clicks";

import { AD_THEMES, type AdTheme } from "./adtypes";

export { AD_THEMES, type AdTheme } from "./adtypes";
export type AdPlacement = "home" | "jobs";
export const AD_IMAGE_MAX_BYTES = 500 * 1024;

/** Reklama agencji przygotowana przez nas (pakiet Premium). */
export type Ad = {
  id: number;
  offerId: number;
  agencyName: string;
  agencyLogo: string;
  headline: string;
  body: string;
  cta: string;
  /** Dokąd prowadzi przycisk; puste = zlecenia agencji u nas albo jej strona. */
  url: string;
  theme: AdTheme;
  image: string;
};
export type AdInput = {
  offerId: number; headline: string; body: string; cta: string; url: string; theme: AdTheme;
  onHome: boolean; onJobs: boolean; startsOn: string; endsOn: string; published: boolean; notes: string;
};
export type AdminAd = Ad & AdInput & { active: boolean; hasImage: boolean };

const SELECT = `SELECT a.id, a.offer_id, a.headline, a.body, a.cta, a.url, a.theme, a.image_type, a.on_home, a.on_jobs,
  to_char(a.starts_on, 'YYYY-MM-DD') AS starts_on, to_char(a.ends_on, 'YYYY-MM-DD') AS ends_on, a.published, a.notes,
  extract(epoch FROM a.updated_at)::bigint AS version,
  o.name AS agency_name, o.logo_type, extract(epoch FROM o.updated_at)::bigint AS logo_version, o.website, o.apply_url,
  (a.published AND o.published AND (a.starts_on IS NULL OR a.starts_on <= current_date)
    AND (a.ends_on IS NULL OR a.ends_on >= current_date)) AS active
  FROM ads a JOIN offers o ON o.id = a.offer_id`;

function fromRow(r: Record<string, unknown>): AdminAd {
  const theme = typeof r.theme === "string" && r.theme in AD_THEMES ? (r.theme as AdTheme) : "navy";
  return {
    id: r.id as number,
    offerId: r.offer_id as number,
    agencyName: r.agency_name as string,
    agencyLogo: r.logo_type ? `/logo/${r.offer_id}?v=${r.logo_version}` : "",
    headline: r.headline as string,
    body: r.body as string,
    cta: (r.cta as string) || "Zobacz ofertę",
    url: r.url as string,
    theme,
    image: r.image_type ? `/reklama/${r.id}/obraz?v=${r.version}` : "",
    hasImage: Boolean(r.image_type),
    onHome: r.on_home as boolean,
    onJobs: r.on_jobs as boolean,
    startsOn: (r.starts_on as string) ?? "",
    endsOn: (r.ends_on as string) ?? "",
    published: r.published as boolean,
    notes: r.notes as string,
    active: r.active === true,
  };
}

function publicAd(a: AdminAd): Ad {
  const { id, offerId, agencyName, agencyLogo, headline, body, cta, url, theme, image } = a;
  return { id, offerId, agencyName, agencyLogo, headline, body, cta, url, theme, image };
}

/**
 * Losuje jedną aktywną reklamę dla danego miejsca i liczy jej wyświetlenie.
 * Gdy reklam jest kilka, wyświetlają się na zmianę.
 */
export async function pickAd(placement: AdPlacement, userAgent: string): Promise<Ad | null> {
  try {
    const col = placement === "home" ? "a.on_home" : "a.on_jobs";
    const { rows } = await pool.query(`${SELECT} WHERE ${col} AND a.published AND o.published
      AND (a.starts_on IS NULL OR a.starts_on <= current_date) AND (a.ends_on IS NULL OR a.ends_on >= current_date)
      ORDER BY random() LIMIT 1`);
    if (!rows[0]) return null;
    const ad = fromRow(rows[0]);
    if (!/bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i.test(userAgent)) {
      await pool.query(
        `INSERT INTO ad_stats (ad_id, month, views) VALUES ($1, $2, 1)
         ON CONFLICT (ad_id, month) DO UPDATE SET views = ad_stats.views + 1`, [ad.id, monthKey()],
      ).catch((e) => console.error("Licznik wyświetleń reklam:", e));
    }
    return publicAd(ad);
  } catch (e) {
    // Reklama nigdy nie może zepsuć strony.
    console.error("Reklama:", e);
    return null;
  }
}

/** Adres docelowy reklamy (dla przekierowania) albo null, gdy reklama nie jest aktywna. */
export async function adTarget(id: number): Promise<string | null> {
  const { rows } = await pool.query(`${SELECT} WHERE a.id = $1`, [id]);
  if (!rows[0]) return null;
  const a = fromRow(rows[0]);
  if (!a.active) return null;
  return a.url || (rows[0].website as string) || `/zlecenia?agencja=${a.offerId}`;
}

export async function countAdClick(id: number): Promise<void> {
  await pool.query(
    `INSERT INTO ad_stats (ad_id, month, clicks) VALUES ($1, $2, 1)
     ON CONFLICT (ad_id, month) DO UPDATE SET clicks = ad_stats.clicks + 1`, [id, monthKey()],
  );
}

export async function listAllAds(): Promise<AdminAd[]> {
  const { rows } = await pool.query(`${SELECT} ORDER BY active DESC, a.created_at DESC`);
  return rows.map(fromRow);
}

export async function getAd(id: number): Promise<AdminAd | null> {
  const { rows } = await pool.query(`${SELECT} WHERE a.id = $1`, [id]);
  return rows[0] ? fromRow(rows[0]) : null;
}

/** Statystyki: ten i poprzedni miesiąc, według id reklamy. */
export async function adStats(): Promise<Map<number, { now: { views: number; clicks: number }; prev: { views: number; clicks: number } }>> {
  const now = monthKey(), prev = monthKey(new Date(), -1);
  const { rows } = await pool.query<{ ad_id: number; month: string; views: number; clicks: number }>(
    "SELECT ad_id, month, views, clicks FROM ad_stats WHERE month IN ($1, $2)", [now, prev],
  );
  const m = new Map<number, { now: { views: number; clicks: number }; prev: { views: number; clicks: number } }>();
  for (const r of rows) {
    const e = m.get(r.ad_id) ?? { now: { views: 0, clicks: 0 }, prev: { views: 0, clicks: 0 } };
    e[r.month === now ? "now" : "prev"] = { views: r.views, clicks: r.clicks };
    m.set(r.ad_id, e);
  }
  return m;
}

const COLS: [keyof AdInput, string][] = [
  ["offerId", "offer_id"], ["headline", "headline"], ["body", "body"], ["cta", "cta"], ["url", "url"], ["theme", "theme"],
  ["onHome", "on_home"], ["onJobs", "on_jobs"], ["startsOn", "starts_on"], ["endsOn", "ends_on"], ["published", "published"], ["notes", "notes"],
];
const vals = (a: AdInput) => COLS.map(([k]) => (k === "startsOn" || k === "endsOn" ? a[k] || null : a[k]));

export async function saveAd(id: number, a: AdInput): Promise<number> {
  if (id) {
    await pool.query(`UPDATE ads SET ${COLS.map(([, c], i) => `${c}=$${i + 1}`).join(", ")}, updated_at=now() WHERE id=$${COLS.length + 1}`, [...vals(a), id]);
    return id;
  }
  const { rows } = await pool.query(
    `INSERT INTO ads (${COLS.map(([, c]) => c).join(", ")}) VALUES (${COLS.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING id`, vals(a),
  );
  return rows[0].id;
}

export async function setAdImage(id: number, img: { data: Buffer; type: string } | null): Promise<void> {
  await pool.query("UPDATE ads SET image = $1, image_type = $2, updated_at = now() WHERE id = $3", [img?.data ?? null, img?.type ?? "", id]);
}

export async function getAdImage(id: number, includeDrafts = false): Promise<{ data: Buffer; type: string } | null> {
  const { rows } = await pool.query(
    `SELECT image, image_type FROM ads WHERE id = $1 AND image IS NOT NULL ${includeDrafts ? "" : "AND published"}`, [id]);
  return rows[0] ? { data: rows[0].image, type: rows[0].image_type } : null;
}

export async function deleteAd(id: number): Promise<void> {
  await pool.query("DELETE FROM ads WHERE id = $1", [id]);
}

export async function setAdPublished(id: number, published: boolean): Promise<void> {
  await pool.query("UPDATE ads SET published = $1, updated_at = now() WHERE id = $2", [published, id]);
}

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export function parseAdForm(f: FormData): { ok: true; ad: AdInput } | { ok: false; error: string } {
  const theme = text(f, "theme", 10);
  const url = text(f, "url", 500);
  const ad: AdInput = {
    offerId: Number(text(f, "offerId", 12)) || 0,
    headline: text(f, "headline", 70),
    body: text(f, "body", 180),
    cta: text(f, "cta", 28),
    url: /^https?:\/\//i.test(url) || url.startsWith("/") ? url : "",
    theme: theme in AD_THEMES ? (theme as AdTheme) : "navy",
    onHome: f.get("onHome") === "on",
    onJobs: f.get("onJobs") === "on",
    startsOn: isDate(text(f, "startsOn", 10)) ? text(f, "startsOn", 10) : "",
    endsOn: isDate(text(f, "endsOn", 10)) ? text(f, "endsOn", 10) : "",
    published: f.get("published") === "on",
    notes: text(f, "notes", 1000),
  };
  if (!ad.offerId) return { ok: false, error: "Wybierz agencję." };
  if (!ad.headline) return { ok: false, error: "Wpisz hasło reklamy." };
  if (!ad.onHome && !ad.onJobs) return { ok: false, error: "Zaznacz, gdzie reklama ma się wyświetlać." };
  if (ad.startsOn && ad.endsOn && ad.startsOn > ad.endsOn) return { ok: false, error: "Data końca jest przed datą startu." };
  return { ok: true, ad };
}

/** Typ obrazka po pierwszych bajtach pliku. */
export function imageType(b: Buffer): string | null {
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}
