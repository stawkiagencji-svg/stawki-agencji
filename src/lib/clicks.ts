import { pool } from "./db";

/** Bieżący miesiąc w formacie RRRR-MM (czas polski). */
export function monthKey(d = new Date(), offset = 0): string {
  const pl = new Date(d.toLocaleString("en-US", { timeZone: "Europe/Warsaw" }));
  pl.setDate(1);
  pl.setMonth(pl.getMonth() + offset);
  return `${pl.getFullYear()}-${String(pl.getMonth() + 1).padStart(2, "0")}`;
}

export async function countApplyClick(offerId: number): Promise<void> {
  await pool.query(
    `INSERT INTO apply_clicks (offer_id, month, clicks) VALUES ($1, $2, 1)
     ON CONFLICT (offer_id, month) DO UPDATE SET clicks = apply_clicks.clicks + 1`,
    [offerId, monthKey()],
  );
}

/** Kliknięcia „Aplikuj” w tym i poprzednim miesiącu, według id oferty. */
export async function applyClicksByOffer(): Promise<Map<number, { now: number; prev: number }>> {
  const now = monthKey(), prev = monthKey(new Date(), -1);
  const { rows } = await pool.query<{ offer_id: number; month: string; clicks: number }>(
    "SELECT offer_id, month, clicks FROM apply_clicks WHERE month IN ($1, $2)", [now, prev],
  );
  const m = new Map<number, { now: number; prev: number }>();
  for (const r of rows) {
    const e = m.get(r.offer_id) ?? { now: 0, prev: 0 };
    if (r.month === now) e.now = r.clicks; else e.prev = r.clicks;
    m.set(r.offer_id, e);
  }
  return m;
}

export async function countJobClick(jobId: number): Promise<void> {
  await pool.query(
    `INSERT INTO job_clicks (job_id, month, clicks) VALUES ($1, $2, 1)
     ON CONFLICT (job_id, month) DO UPDATE SET clicks = job_clicks.clicks + 1`,
    [jobId, monthKey()],
  );
}

/** Kliknięcia „Aplikuj” w zleceniach: łącznie, według id zlecenia. */
export async function jobClicks(): Promise<Map<number, number>> {
  const { rows } = await pool.query<{ job_id: number; n: number }>(
    "SELECT job_id, sum(clicks)::int AS n FROM job_clicks GROUP BY job_id",
  );
  return new Map(rows.map((r) => [r.job_id, r.n]));
}
