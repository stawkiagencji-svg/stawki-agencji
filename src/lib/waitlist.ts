import { pool } from "./db";

export { EXPERIENCE, GERMAN_LEVELS } from "./waitlist-options";

export type WaitlistEntry = {
  id: number; name: string; phone: string; email: string; german: string; experience: string;
  available: string; note: string; source: string; contacted: boolean; createdOn: string;
};

const PER_HOUR = 3;
const MAX_ENTRIES = 5000;
/** Dane z listy usuwamy po 12 miesiącach (polityka prywatności). */
const RETENTION = "12 months";

export async function addToWaitlist(
  e: Omit<WaitlistEntry, "id" | "contacted" | "createdOn">, ipHash: string,
): Promise<string | null> {
  await pool.query(`DELETE FROM waitlist WHERE created_at < now() - interval '${RETENTION}'`);
  await pool.query("UPDATE waitlist SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '30 days'");
  const { rows } = await pool.query<{ recent: number; total: number; dup: number }>(
    `SELECT count(*) FILTER (WHERE ip_hash = $1 AND created_at > now() - interval '1 hour')::int AS recent,
            count(*)::int AS total,
            count(*) FILTER (WHERE ($2 <> '' AND phone = $2) OR ($3 <> '' AND lower(email) = lower($3)))::int AS dup
     FROM waitlist`,
    [ipHash, e.phone, e.email],
  );
  if (rows[0].dup > 0) return null; // już jest na liście – nie dublujemy, ale dziękujemy
  if (rows[0].recent >= PER_HOUR) return "Wysłano już kilka zapisów z tego urządzenia. Spróbuj ponownie za godzinę.";
  if (rows[0].total >= MAX_ENTRIES) return "Lista jest chwilowo pełna. Napisz do nas na Facebooku.";
  await pool.query(
    `INSERT INTO waitlist (name, phone, email, german, experience, available, note, source, ip_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [e.name, e.phone, e.email, e.german, e.experience, e.available, e.note, e.source, ipHash],
  );
  return null;
}

export async function listWaitlist(): Promise<WaitlistEntry[]> {
  const { rows } = await pool.query(
    `SELECT id, name, phone, email, german, experience, available, note, source, contacted,
            to_char(created_at, 'YYYY-MM-DD') AS created_on
     FROM waitlist ORDER BY contacted, created_at DESC`,
  );
  return rows.map((r) => ({ ...r, createdOn: r.created_on }));
}

export async function setContacted(id: number, contacted: boolean): Promise<void> {
  await pool.query("UPDATE waitlist SET contacted = $1 WHERE id = $2", [contacted, id]);
}

export async function deleteWaitlistEntry(id: number): Promise<void> {
  await pool.query("DELETE FROM waitlist WHERE id = $1", [id]);
}
