import { pool } from "./db";
import { isPlan, JOB_DAYS, JOB_LIMITS, type PlanKey } from "./packages";
import { CONTRACTS, type ContractKey } from "./types";

/** Zlecenie (oferta pracy) dodane przez agencję. */
export type Job = {
  id: number;
  /** Wpis agencji w porównywarce; null = agencji jeszcze nie ma na liście (tylko zgłoszenia z formularza). */
  offerId: number | null;
  /** Nazwa agencji: z porównywarki albo wpisana w zgłoszeniu. */
  agencyName: string;
  agencyLogo: string;
  agencyWebsite: string;
  agencyApplyUrl: string;
  agencyPlan: PlanKey;
  title: string;
  /** Miejscowość lub region w Niemczech. */
  location: string;
  /** Termin wyjazdu: data RRRR-MM-DD albo pusty. */
  startDate: string;
  duration: string;
  /** Stawka netto w € miesięcznie; null = nie podano. */
  payMin: number | null;
  payMax: number | null;
  payNote: string;
  /** Wymagany niemiecki (indeks w GERMAN); null = nie podano. */
  german: number | null;
  contract: ContractKey | "";
  travel: boolean;
  /** Wymagane prawo jazdy. */
  driving: boolean;
  patient: string;
  duties: string;
  housing: string;
  description: string;
  applyUrl: string;
  /** Kontakt do rekrutacji agencji (telefon, e-mail) – publiczny. */
  contact: string;
  featured: boolean;
  published: boolean;
  /** Data wygaśnięcia RRRR-MM-DD; puste = jeszcze nie opublikowane. */
  expiresOn: string;
  /** Data dodania RRRR-MM-DD. */
  createdOn: string;
};

export type JobInput = Omit<Job, "id" | "agencyLogo" | "agencyWebsite" | "agencyApplyUrl" | "agencyPlan" | "createdOn">;
export type AdminJob = Job & { origin: string; submitterEmail: string; active: boolean };

const COLUMNS: [keyof JobInput, string][] = [
  ["offerId", "offer_id"], ["agencyName", "agency_name"], ["title", "title"], ["location", "location"],
  ["startDate", "start_date"], ["duration", "duration"], ["payMin", "pay_min"], ["payMax", "pay_max"],
  ["payNote", "pay_note"], ["german", "german"], ["contract", "contract"], ["travel", "travel"],
  ["driving", "driving"], ["patient", "patient"], ["duties", "duties"], ["housing", "housing"],
  ["description", "description"], ["applyUrl", "apply_url"], ["contact", "contact"], ["featured", "featured"],
  ["published", "published"], ["expiresOn", "expires_on"],
];

const SELECT = `SELECT j.id, ${COLUMNS.filter(([k]) => k !== "expiresOn" && k !== "agencyName").map(([, c]) => "j." + c).join(", ")},
  to_char(j.expires_on, 'YYYY-MM-DD') AS expires_on, to_char(j.created_at AT TIME ZONE 'Europe/Warsaw', 'YYYY-MM-DD') AS created_on,
  COALESCE(o.name, j.agency_name) AS agency_name, o.website AS agency_website, o.apply_url AS agency_apply_url,
  o.plan AS agency_plan, o.logo_type, extract(epoch FROM o.updated_at)::bigint AS logo_version,
  j.origin, j.submitter_email,
  (j.published AND j.expires_on >= current_date AND COALESCE(o.published, FALSE)) AS active
  FROM jobs j LEFT JOIN offers o ON o.id = j.offer_id`;

function fromRow(r: Record<string, unknown>): AdminJob {
  const j = { id: r.id } as Record<string, unknown>;
  for (const [key, col] of COLUMNS) j[key] = r[col];
  j.expiresOn = r.expires_on ?? "";
  j.createdOn = r.created_on;
  j.contract = typeof r.contract === "string" && r.contract in CONTRACTS ? r.contract : "";
  j.agencyWebsite = r.agency_website ?? "";
  j.agencyApplyUrl = r.agency_apply_url ?? "";
  j.agencyPlan = typeof r.agency_plan === "string" && isPlan(r.agency_plan) ? r.agency_plan : "free";
  j.agencyLogo = r.logo_type ? `/logo/${r.offer_id}?v=${r.logo_version}` : "";
  j.origin = r.origin;
  j.submitterEmail = r.submitter_email;
  j.active = r.active === true;
  return j as AdminJob;
}

/** Bez danych zgłaszającego – do stron publicznych. */
function publicJob(j: AdminJob): Job {
  const { origin: _o, submitterEmail: _e, active: _a, ...rest } = j;
  // Zlecenia agencji z pakietem Premium są zawsze wyróżnione.
  return { ...rest, featured: rest.featured || rest.agencyPlan === "premium" };
}

const ACTIVE = "j.published AND j.expires_on >= current_date AND o.published";
// Najpierw wyróżnione (Premium), potem najbliższy termin wyjazdu, potem najnowsze.
const ORDER = "j.featured DESC, (o.plan = 'premium') DESC, NULLIF(j.start_date, '') ASC NULLS LAST, j.created_at DESC";

export async function listActiveJobs(): Promise<Job[]> {
  const { rows } = await pool.query(`${SELECT} WHERE ${ACTIVE} ORDER BY ${ORDER}`);
  return rows.map((r) => publicJob(fromRow(r)));
}

export async function getActiveJob(id: number): Promise<Job | null> {
  const { rows } = await pool.query(`${SELECT} WHERE j.id = $1 AND ${ACTIVE}`, [id]);
  return rows[0] ? publicJob(fromRow(rows[0])) : null;
}

/** Wszystkie zlecenia dla panelu: najpierw zgłoszenia do sprawdzenia, potem aktywne, potem wygasłe. */
export async function listAllJobs(): Promise<AdminJob[]> {
  const { rows } = await pool.query(
    `${SELECT} ORDER BY j.published, (j.expires_on >= current_date) DESC NULLS LAST, j.created_at DESC`,
  );
  return rows.map(fromRow);
}

export async function getJob(id: number): Promise<AdminJob | null> {
  const { rows } = await pool.query(`${SELECT} WHERE j.id = $1`, [id]);
  return rows[0] ? fromRow(rows[0]) : null;
}

/** Liczba aktywnych zleceń według agencji. */
export async function activeJobCounts(): Promise<Record<number, number>> {
  const { rows } = await pool.query<{ offer_id: number; n: number }>(
    `SELECT j.offer_id, count(*)::int AS n FROM jobs j JOIN offers o ON o.id = j.offer_id WHERE ${ACTIVE} GROUP BY j.offer_id`,
  );
  return Object.fromEntries(rows.map((r) => [r.offer_id, r.n]));
}

/** Czy agencja może dodać kolejne zlecenie w swoim pakiecie (liczą się aktywne i czekające na sprawdzenie). */
export async function jobLimitReached(offerId: number, exceptJobId = 0): Promise<{ reached: boolean; limit: number | null; plan: PlanKey }> {
  const { rows } = await pool.query<{ plan: string; n: number }>(
    `SELECT o.plan, (SELECT count(*)::int FROM jobs j WHERE j.offer_id = o.id AND j.id <> $2
       AND ((j.published AND j.expires_on >= current_date) OR (NOT j.published AND j.origin = 'form'))) AS n
     FROM offers o WHERE o.id = $1`,
    [offerId, exceptJobId],
  );
  const plan = rows[0] && isPlan(rows[0].plan) ? rows[0].plan : "free";
  const limit = JOB_LIMITS[plan];
  return { reached: limit !== null && (rows[0]?.n ?? 0) >= limit, limit, plan };
}

const values = (j: JobInput) => COLUMNS.map(([key]) => (key === "expiresOn" ? j.expiresOn || null : j[key]));

export async function createJob(j: JobInput): Promise<number> {
  const cols = COLUMNS.map(([, c]) => c).join(", ");
  const params = COLUMNS.map((_, i) => `$${i + 1}`).join(", ");
  const { rows } = await pool.query(`INSERT INTO jobs (${cols}) VALUES (${params}) RETURNING id`, values(j));
  return rows[0].id;
}

export async function updateJob(id: number, j: JobInput): Promise<void> {
  const sets = COLUMNS.map(([, c], i) => `${c}=$${i + 1}`).join(", ");
  await pool.query(`UPDATE jobs SET ${sets}, updated_at=now() WHERE id=$${COLUMNS.length + 1}`, [...values(j), id]);
}

export async function deleteJob(id: number): Promise<void> {
  await pool.query("DELETE FROM jobs WHERE id = $1", [id]);
}

/** Publikuje zlecenie (albo przedłuża) na kolejne JOB_DAYS dni od dziś. */
export async function extendJob(id: number): Promise<void> {
  await pool.query(
    `UPDATE jobs SET published = TRUE, expires_on = current_date + $2::int, updated_at = now() WHERE id = $1`, [id, JOB_DAYS],
  );
}

export async function hideJob(id: number): Promise<void> {
  await pool.query("UPDATE jobs SET published = FALSE, updated_at = now() WHERE id = $1", [id]);
}

/** Data wygaśnięcia dla nowo publikowanego zlecenia: dziś + JOB_DAYS (RRRR-MM-DD). */
export function defaultExpiry(): string {
  const d = new Date(Date.now() + JOB_DAYS * 86400000);
  return d.toISOString().slice(0, 10);
}

const SUBMISSIONS_PER_HOUR = 5;
const MAX_PENDING = 300;

/** Zapisuje zgłoszenie zlecenia z formularza (do sprawdzenia). Zwraca komunikat błędu albo null. */
export async function createJobSubmission(j: JobInput, meta: { email: string; ipHash: string }): Promise<string | null> {
  await pool.query("UPDATE jobs SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '30 days'");
  const { rows } = await pool.query<{ recent: number; pending: number }>(
    `SELECT count(*) FILTER (WHERE ip_hash = $1 AND created_at > now() - interval '1 hour')::int AS recent,
            count(*) FILTER (WHERE origin = 'form' AND NOT published)::int AS pending
     FROM jobs`,
    [meta.ipHash],
  );
  if (rows[0].recent >= SUBMISSIONS_PER_HOUR) return "Wysłano już kilka zleceń z tego urządzenia. Spróbuj ponownie za godzinę.";
  if (rows[0].pending >= MAX_PENDING) return "Formularz jest chwilowo przepełniony. Spróbuj ponownie za kilka dni.";
  const id = await createJob({ ...j, published: false, featured: false, expiresOn: "" });
  await pool.query("UPDATE jobs SET origin = 'form', submitter_email = $1, ip_hash = $2 WHERE id = $3", [meta.email, meta.ipHash, id]);
  return null;
}

/** Agencje do wyboru w formularzach: id, nazwa, pakiet. */
export async function listAgencyOptions(all = false): Promise<{ id: number; name: string; plan: PlanKey; published: boolean }[]> {
  const { rows } = await pool.query<{ id: number; name: string; plan: string; published: boolean }>(
    `SELECT id, name, plan, published FROM offers ${all ? "" : "WHERE published"} ORDER BY lower(name)`,
  );
  return rows.map((r) => ({ ...r, plan: isPlan(r.plan) ? r.plan : "free" }));
}

export async function setAgencyPlan(offerId: number, plan: PlanKey): Promise<void> {
  await pool.query("UPDATE offers SET plan = $1 WHERE id = $2", [plan, offerId]);
}

const text = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const url = (f: FormData, k: string) => {
  const v = text(f, k, 500);
  return /^https?:\/\//i.test(v) ? v : "";
};
const optionalNumber = (f: FormData, k: string) => {
  const v = text(f, k, 20);
  return v === "" ? null : Number(v);
};
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Odczytuje i sprawdza formularz zlecenia (panel i formularz publiczny). */
export function parseJobForm(f: FormData): { ok: true; job: JobInput } | { ok: false; error: string } {
  const offerId = Number(text(f, "offerId", 12)) || null;
  const german = text(f, "german", 2);
  const contract = text(f, "contract", 20);
  const job: JobInput = {
    offerId,
    agencyName: offerId ? "" : text(f, "agencyName", 120),
    title: text(f, "title", 140),
    location: text(f, "location", 120),
    startDate: isDate(text(f, "startDate", 10)) ? text(f, "startDate", 10) : "",
    duration: text(f, "duration", 80),
    payMin: optionalNumber(f, "payMin"),
    payMax: optionalNumber(f, "payMax"),
    payNote: text(f, "payNote", 300),
    german: german === "" ? null : Math.min(3, Math.max(0, Number(german) || 0)),
    contract: contract in CONTRACTS ? (contract as ContractKey) : "",
    travel: f.get("travel") === "on",
    driving: f.get("driving") === "on",
    patient: text(f, "patient", 1200),
    duties: text(f, "duties", 1200),
    housing: text(f, "housing", 800),
    description: text(f, "description", 2000),
    applyUrl: url(f, "applyUrl"),
    contact: text(f, "contact", 200),
    featured: f.get("featured") === "on",
    published: f.get("published") === "on",
    expiresOn: isDate(text(f, "expiresOn", 10)) ? text(f, "expiresOn", 10) : "",
  };
  if (!job.offerId && !job.agencyName) return { ok: false, error: "Wybierz agencję z listy albo wpisz jej nazwę." };
  if (!job.title) return { ok: false, error: "Wpisz tytuł zlecenia, np. „Opieka nad panią (82 l.), okolice Monachium”." };
  if (!job.location) return { ok: false, error: "Wpisz miejscowość albo region w Niemczech." };
  for (const v of [job.payMin, job.payMax])
    if (v !== null && (!Number.isFinite(v) || v <= 0 || v > 20000)) return { ok: false, error: "Stawka musi być kwotą w euro netto na miesiąc." };
  if (job.payMin !== null && job.payMax !== null && job.payMin > job.payMax)
    return { ok: false, error: "Stawka „od” nie może być wyższa niż „do”." };
  if (job.payMin !== null) job.payMin = Math.round(job.payMin);
  if (job.payMax !== null) job.payMax = Math.round(job.payMax);
  if (!job.patient && !job.description) return { ok: false, error: "Opisz krótko podopiecznego albo zlecenie." };
  return { ok: true, job };
}

export { jobPay, plDate } from "./jobformat";
