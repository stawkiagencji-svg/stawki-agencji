import { randomBytes } from "node:crypto";
import { accessLink } from "./access";
import { pool } from "./db";
import { sendMail } from "./notify";
import { CONTACT_LIMITS, isPlan, type PlanKey } from "./packages";
import { SITE_URL } from "./site";
import { EXPERIENCE, GERMAN_LEVELS } from "./waitlist-options";

/** Skrót profilu – jedyne dane widoczne publicznie. Tylko pola z listy, bez tekstu wpisywanego ręcznie. */
export type CarerTeaser = { id: number; german: string; experience: string; availableFrom: string; driving: boolean };
export type CarerInput = Omit<CarerTeaser, "id"> & { name: string; phone: string; about: string };
export type Carer = CarerInput & {
  id: number; email: string; hasCv: boolean; confirmed: boolean; visible: boolean; blocked: boolean; createdOn: string;
};
export type RequestStatus = "pending" | "accepted" | "declined";

const PER_HOUR = 3;
const MAX_CARERS = 5000;
export const CV_MAX_BYTES = 3 * 1024 * 1024;
const PUBLIC = "c.visible AND c.confirmed AND NOT c.blocked";
const PAID = "o.plan IN ('standard', 'premium')";
const newKey = () => randomBytes(24).toString("hex");

const FIELDS = `c.id, c.name, c.phone, c.email, c.german, c.experience, c.available_from AS "availableFrom", c.driving, c.about,
  c.cv IS NOT NULL AS "hasCv", c.confirmed, c.visible, c.blocked, to_char(c.created_at, 'YYYY-MM-DD') AS "createdOn"`;

/** Odczytuje i sprawdza pola profilu. */
export function parseCarer(f: FormData): { ok: true; carer: CarerInput } | { ok: false; error: string } {
  const get = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  const c: CarerInput = {
    name: get("name", 80).replace(/\s+/g, " "), phone: get("phone", 30), german: get("german", 40), experience: get("experience", 40),
    availableFrom: get("availableFrom", 10), driving: f.get("driving") === "on", about: get("about", 2000),
  };
  if (!c.name) return { ok: false, error: "Wpisz swoje imię." };
  if (!/^\+?[\d\s()-]{9,20}$/.test(c.phone)) return { ok: false, error: "Sprawdź numer telefonu." };
  if (!GERMAN_LEVELS.includes(c.german)) return { ok: false, error: "Wybierz poziom niemieckiego z listy." };
  if (!EXPERIENCE.includes(c.experience)) return { ok: false, error: "Wybierz doświadczenie z listy." };
  if (c.availableFrom && (!/^\d{4}-\d{2}-\d{2}$/.test(c.availableFrom) || Number.isNaN(Date.parse(c.availableFrom))))
    return { ok: false, error: "Sprawdź datę wyjazdu." };
  return { ok: true, carer: c };
}

/** Usuwa profile niepotwierdzone po 7 dniach i nieaktualizowane od 12 miesięcy (polityka prywatności). */
export async function purgeCarers(): Promise<void> {
  await pool.query(`DELETE FROM carers WHERE (NOT confirmed AND created_at < now() - interval '7 days') OR updated_at < now() - interval '12 months'`);
  await pool.query("UPDATE carers SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '30 days'");
}

/** Zakłada profil (niewidoczny do potwierdzenia). Gdy adres już istnieje, niczego nie zmienia. Zwraca komunikat błędu albo null. */
export async function createCarer(c: CarerInput, email: string, ipHash: string): Promise<string | null> {
  await purgeCarers();
  const { rows } = await pool.query<{ recent: number; total: number }>(
    `SELECT count(*) FILTER (WHERE ip_hash = $1 AND created_at > now() - interval '1 hour')::int AS recent, count(*)::int AS total FROM carers`, [ipHash],
  );
  if (rows[0].recent >= PER_HOUR) return "Założono już kilka profili z tego urządzenia. Spróbuj ponownie za godzinę.";
  if (rows[0].total >= MAX_CARERS) return "Nie możemy teraz przyjąć nowych profili. Napisz do nas na Facebooku.";
  await pool.query(
    `INSERT INTO carers (name, phone, email, german, experience, available_from, driving, about, link_key, ip_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (lower(email)) DO NOTHING`,
    [c.name, c.phone, email, c.german, c.experience, c.availableFrom, c.driving, c.about, newKey(), ipHash],
  );
  return null;
}

/** Wysyła link do profilu, najwyżej raz na 5 minut. Nie zdradza, czy adres jest w bazie. */
export async function sendCarerLink(email: string): Promise<void> {
  const { rows } = await pool.query(
    `UPDATE carers SET link_sent_at = now() WHERE lower(email) = lower($1) AND NOT blocked
       AND (link_sent_at IS NULL OR link_sent_at < now() - interval '5 minutes') RETURNING id, email, link_key`, [email],
  );
  if (!rows[0]) return;
  const sent = await sendMail(rows[0].email, "Twój profil opiekunki – link do wejścia",
    `Dzień dobry,\n\noto link do Twojego profilu na stawkiagencji.pl:\n${accessLink("carer", rows[0].id, rows[0].link_key)}\n\n`
    + "Link działa 7 dni. Nie przekazuj go nikomu. Nowy profil będzie widoczny dopiero, gdy klikniesz w nim „Pokaż mój profil agencjom”.\n\n"
    + "Jeśli to nie Ty zakładałaś profil, zignoruj tę wiadomość. Niepotwierdzony profil usuniemy po 7 dniach.");
  if (!sent) await pool.query("UPDATE carers SET link_sent_at = NULL WHERE id = $1", [rows[0].id]);
}

export async function getCarer(id: number): Promise<Carer | null> {
  const { rows } = await pool.query(`SELECT ${FIELDS} FROM carers c WHERE c.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function updateCarer(id: number, c: CarerInput): Promise<void> {
  await pool.query(
    `UPDATE carers SET name=$2, phone=$3, german=$4, experience=$5, available_from=$6, driving=$7, about=$8, updated_at=now() WHERE id=$1`,
    [id, c.name, c.phone, c.german, c.experience, c.availableFrom, c.driving, c.about],
  );
}

/** Pokazuje albo ukrywa skrót profilu. Pokazanie potwierdza też adres e-mail (opiekunka weszła z linku). */
export async function setVisible(id: number, visible: boolean): Promise<void> {
  await pool.query("UPDATE carers SET visible = $2, confirmed = confirmed OR $2, updated_at = now() WHERE id = $1", [id, visible]);
}

const CV_TYPES: [string, string, number[]][] = [
  ["application/pdf", "pdf", [0x25, 0x50, 0x44, 0x46]],
  ["image/jpeg", "jpg", [0xff, 0xd8, 0xff]],
  ["image/png", "png", [0x89, 0x50, 0x4e, 0x47]],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx", [0x50, 0x4b, 0x03, 0x04]],
];
/** Rodzaj pliku według jego zawartości, nie nazwy. */
export const cvType = (data: Buffer) => CV_TYPES.find(([, , sig]) => sig.every((b, i) => data[i] === b))?.[0] ?? null;

export async function setCv(id: number, cv: { data: Buffer; type: string } | null): Promise<void> {
  await pool.query("UPDATE carers SET cv = $2, cv_type = $3, updated_at = now() WHERE id = $1", [id, cv?.data ?? null, cv?.type ?? ""]);
}

/** CV dla samej opiekunki (offerId = null) albo dla agencji z pakietem i zgodą opiekunki. */
export async function getCv(carerId: number, offerId: number | null): Promise<{ data: Buffer; type: string; ext: string } | null> {
  if (!Number.isInteger(carerId) || carerId <= 0 || carerId > 2147483647) return null;
  const { rows } = await pool.query(
    offerId === null
      ? "SELECT cv, cv_type FROM carers WHERE id = $1 AND cv IS NOT NULL"
      : `SELECT c.cv, c.cv_type FROM carers c JOIN contact_requests r ON r.carer_id = c.id JOIN offers o ON o.id = r.offer_id
         WHERE c.id = $1 AND o.id = $2 AND r.status = 'accepted' AND ${PAID} AND NOT c.blocked AND c.cv IS NOT NULL`,
    offerId === null ? [carerId] : [carerId, offerId],
  );
  const type = CV_TYPES.find(([t]) => t === rows[0]?.cv_type);
  return type ? { data: rows[0].cv, type: type[0], ext: type[1] } : null;
}

/** Agencje, które mają teraz dostęp do danych opiekunki – trzeba je powiadomić o cofnięciu zgody. */
async function tellAgenciesToDelete(carerId: number, offerId: number | null): Promise<void> {
  const { rows } = await pool.query(
    `SELECT a.email FROM contact_requests r JOIN agency_access a ON a.offer_id = r.offer_id
     WHERE r.carer_id = $1 AND r.status = 'accepted' AND ($2::int IS NULL OR r.offer_id = $2)`, [carerId, offerId],
  );
  await Promise.all(rows.map((r) => sendMail(r.email, `Profil nr ${carerId}: opiekunka wycofała zgodę`,
    `Dzień dobry,\n\nopiekunka z profilu nr ${carerId} wycofała zgodę na kontakt albo usunęła profil. Prosimy nie kontaktować się z nią `
    + "i usunąć jej dane, w tym pobrane CV, chyba że mają Państwo inną podstawę, żeby je przechowywać (np. zawartą umowę).")));
}

export async function deleteCarer(id: number): Promise<void> {
  await tellAgenciesToDelete(id, null);
  await pool.query("DELETE FROM carers WHERE id = $1", [id]);
}

export async function setBlocked(id: number, blocked: boolean): Promise<void> {
  await pool.query("UPDATE carers SET blocked = $2 WHERE id = $1", [id, blocked]);
}

export async function listTeasers(): Promise<CarerTeaser[]> {
  const { rows } = await pool.query(
    `SELECT c.id, c.german, c.experience, c.available_from AS "availableFrom", c.driving FROM carers c WHERE ${PUBLIC} ORDER BY c.updated_at DESC`,
  );
  return rows;
}

// ---------- Prośby o kontakt ----------

const MONTH_START = "date_trunc('month', now() AT TIME ZONE 'Europe/Warsaw') AT TIME ZONE 'Europe/Warsaw'";

export async function requestsThisMonth(offerId: number): Promise<number> {
  const { rows } = await pool.query(`SELECT count(*)::int AS n FROM contact_requests WHERE offer_id = $1 AND created_at >= ${MONTH_START}`, [offerId]);
  return rows[0].n;
}

/** Wysyła prośbę agencji. Zwraca komunikat błędu albo null. */
export async function requestContact(carerId: number, offerId: number, message: string): Promise<string | null> {
  const db = await pool.connect();
  let agency = "", email = "", key = "";
  try {
    await db.query("BEGIN");
    // Blokada wiersza agencji: dwa jednoczesne kliknięcia nie przekroczą limitu.
    const offer = await db.query("SELECT name, plan FROM offers WHERE id = $1 FOR UPDATE", [offerId]);
    const plan: PlanKey = offer.rows[0] && isPlan(offer.rows[0].plan) ? offer.rows[0].plan : "free";
    const limit = CONTACT_LIMITS[plan];
    const used = await db.query(`SELECT count(*)::int AS n FROM contact_requests WHERE offer_id = $1 AND created_at >= ${MONTH_START}`, [offerId]);
    const fail = async (error: string) => { await db.query("ROLLBACK"); return error; };
    if (limit === 0) return await fail("Kontakt do opiekunek jest dostępny w pakiecie Standard i Premium.");
    if (limit !== null && used.rows[0].n >= limit) return await fail(`Wykorzystano limit ${limit} próśb w tym miesiącu. W pakiecie Premium nie ma limitu.`);
    const carer = await db.query(`SELECT c.email, c.link_key FROM carers c WHERE c.id = $1 AND ${PUBLIC}`, [carerId]);
    if (!carer.rows[0]) return await fail("Ten profil nie jest już dostępny.");
    const added = await db.query(
      "INSERT INTO contact_requests (carer_id, offer_id, message) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [carerId, offerId, message]);
    if (!added.rowCount) return await fail("Prośba do tej opiekunki została już wysłana.");
    await db.query("COMMIT");
    ({ name: agency } = offer.rows[0]);
    ({ email, link_key: key } = carer.rows[0]);
  } catch (e) {
    await db.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    db.release();
  }
  await sendMail(email, `Agencja ${agency} prosi o kontakt`,
    `Dzień dobry,\n\nagencja ${agency} zobaczyła skrót Twojego profilu i chce się z Tobą skontaktować.\n`
    + "Nie zna Twojego imienia, telefonu ani CV. Zobaczy je tylko, jeśli się zgodzisz.\n\n"
    + `Zgódź się albo odmów tutaj:\n${accessLink("carer", carerId, key)}\n\nLink działa 7 dni. Nie przekazuj go nikomu.`);
  return null;
}

export type CarerRequest = { id: number; offerId: number; agency: string; message: string; status: RequestStatus; createdOn: string };
export async function requestsForCarer(carerId: number): Promise<CarerRequest[]> {
  const { rows } = await pool.query(
    `SELECT r.id, r.offer_id AS "offerId", o.name AS agency, r.message, r.status, to_char(r.created_at, 'YYYY-MM-DD') AS "createdOn"
     FROM contact_requests r JOIN offers o ON o.id = r.offer_id WHERE r.carer_id = $1 ORDER BY (r.status = 'pending') DESC, r.created_at DESC`, [carerId],
  );
  return rows;
}

/** Decyzja opiekunki. Zgodę można później cofnąć – agencja od razu traci dostęp. */
export async function decideRequest(carerId: number, requestId: number, accept: boolean): Promise<void> {
  const { rows } = await pool.query(
    `UPDATE contact_requests r SET status = $3, decided_at = now()
     FROM (SELECT id, status FROM contact_requests WHERE id = $1 AND carer_id = $2 FOR UPDATE) old
     WHERE r.id = old.id AND old.status <> $3
     RETURNING r.offer_id, old.status AS before, (SELECT email FROM agency_access a WHERE a.offer_id = r.offer_id) AS email`,
    [requestId, carerId, accept ? "accepted" : "declined"],
  );
  if (!rows[0]?.email) return;
  if (accept) {
    await sendMail(rows[0].email, `Profil nr ${carerId}: opiekunka zgodziła się na kontakt`,
      `Dzień dobry,\n\nopiekunka z profilu nr ${carerId} zgodziła się na kontakt. Telefon i CV czekają w panelu agencji:\n${SITE_URL}/panel-agencji`);
  } else if (rows[0].before === "accepted") {
    await sendMail(rows[0].email, `Profil nr ${carerId}: opiekunka wycofała zgodę`,
      `Dzień dobry,\n\nopiekunka z profilu nr ${carerId} wycofała zgodę na kontakt. Prosimy nie kontaktować się z nią i usunąć jej dane, `
      + "w tym pobrane CV, chyba że mają Państwo inną podstawę, żeby je przechowywać (np. zawartą umowę).");
  }
}

export type AgencyRequest = CarerTeaser & {
  status: RequestStatus; createdOn: string;
  /** Dane osobowe – wyłącznie po zgodzie opiekunki i z aktywnym pakietem. */
  contact: { name: string; phone: string; email: string; about: string; hasCv: boolean } | null;
};
export async function requestsForAgency(offerId: number): Promise<AgencyRequest[]> {
  const { rows } = await pool.query(
    `SELECT c.id, c.german, c.experience, c.available_from AS "availableFrom", c.driving, r.status, to_char(r.created_at, 'YYYY-MM-DD') AS "createdOn",
       CASE WHEN r.status = 'accepted' AND ${PAID} THEN
         json_build_object('name', c.name, 'phone', c.phone, 'email', c.email, 'about', c.about, 'hasCv', c.cv IS NOT NULL) END AS contact
     FROM contact_requests r JOIN carers c ON c.id = r.carer_id JOIN offers o ON o.id = r.offer_id
     WHERE r.offer_id = $1 AND NOT c.blocked ORDER BY r.created_at DESC`, [offerId],
  );
  return rows;
}

// ---------- Dostęp agencji i panel właścicielki ----------

export async function sendAgencyLink(email: string): Promise<boolean> {
  const { rows } = await pool.query(
    `UPDATE agency_access SET link_sent_at = now() WHERE lower(email) = lower($1)
       AND (link_sent_at IS NULL OR link_sent_at < now() - interval '5 minutes') RETURNING offer_id, email, link_key`, [email],
  );
  if (!rows[0]) return false;
  const sent = await sendMail(rows[0].email, "Panel agencji na stawkiagencji.pl – link do wejścia",
    `Dzień dobry,\n\noto link do panelu agencji:\n${accessLink("agency", rows[0].offer_id, rows[0].link_key)}\n\n`
    + "Link działa 7 dni. Nowy można zamówić na stronie https://stawkiagencji.pl/panel-agencji.");
  if (!sent) await pool.query("UPDATE agency_access SET link_sent_at = NULL WHERE offer_id = $1", [rows[0].offer_id]);
  return sent;
}

/** Ustawia adres agencji; pusty odbiera dostęp. Nowy adres unieważnia stare linki i sesje. */
export async function setAgencyEmail(offerId: number, email: string): Promise<string | null> {
  if (!email) {
    await pool.query("DELETE FROM agency_access WHERE offer_id = $1", [offerId]);
    return null;
  }
  const taken = await pool.query("SELECT 1 FROM agency_access WHERE lower(email) = lower($1) AND offer_id <> $2", [email, offerId]);
  if (taken.rowCount) return "Ten adres jest już przypisany do innej agencji.";
  await pool.query(
    `INSERT INTO agency_access (offer_id, email, link_key) VALUES ($1,$2,$3)
     ON CONFLICT (offer_id) DO UPDATE SET email = $2, link_key = $3, link_sent_at = NULL WHERE lower(agency_access.email) <> lower($2)`,
    [offerId, email, newKey()],
  );
  return null;
}

export type AdminAgency = { id: number; name: string; plan: PlanKey; email: string; link: string; requests: number };
export async function listAgencyAccess(): Promise<AdminAgency[]> {
  const { rows } = await pool.query(
    `SELECT o.id, o.name, o.plan, a.email, a.link_key, (SELECT count(*)::int FROM contact_requests r WHERE r.offer_id = o.id) AS requests
     FROM offers o LEFT JOIN agency_access a ON a.offer_id = o.id ORDER BY (a.email IS NULL), (o.plan = 'free'), lower(o.name)`,
  );
  return rows.map((r) => ({
    id: r.id, name: r.name, plan: isPlan(r.plan) ? r.plan : "free", email: r.email ?? "", requests: r.requests,
    link: r.link_key ? accessLink("agency", r.id, r.link_key) : "",
  }));
}

export async function listCarers(): Promise<(Carer & { link: string; accepted: number; pending: number })[]> {
  await purgeCarers();
  const { rows } = await pool.query(
    `SELECT ${FIELDS}, c.link_key, count(r.id) FILTER (WHERE r.status = 'accepted')::int AS accepted, count(r.id) FILTER (WHERE r.status = 'pending')::int AS pending
     FROM carers c LEFT JOIN contact_requests r ON r.carer_id = c.id GROUP BY c.id ORDER BY c.created_at DESC`,
  );
  return rows.map(({ link_key, ...c }) => ({ ...c, link: accessLink("carer", c.id, link_key) }));
}
