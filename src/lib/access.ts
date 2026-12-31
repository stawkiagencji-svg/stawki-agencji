import { cookies } from "next/headers";
import { safeEqual, sign } from "./auth";
import { pool } from "./db";
import { isPlan, type PlanKey } from "./packages";
import { SITE_URL } from "./site";

// Wejście bez hasła: link z e-maila (ważny 7 dni) zamieniamy na ciasteczko (30 dni).
// Podpis obejmuje link_key z bazy, więc jego zmiana unieważnia wszystkie linki i sesje danej osoby.
export type Kind = "carer" | "agency";
const LINK_DAYS = 7;
const SESSION_DAYS = 30;
const cookieName = (k: Kind) => `${k}_session`;
const now = () => Math.floor(Date.now() / 1000);
const mac = (use: "link" | "session", kind: Kind, id: number, exp: number, key: string) =>
  sign(`${use}:${kind}:${id}:${exp}:${key}`);

async function linkKey(kind: Kind, id: number): Promise<string | null> {
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) return null;
  const { rows } = await pool.query(
    kind === "carer" ? "SELECT link_key FROM carers WHERE id = $1 AND NOT blocked" : "SELECT link_key FROM agency_access WHERE offer_id = $1", [id],
  );
  return rows[0]?.link_key ?? null;
}

export function accessLink(kind: Kind, id: number, key: string): string {
  const exp = now() + LINK_DAYS * 86400;
  return `${SITE_URL}/wejscie?k=${kind}&t=${id}.${exp}.${mac("link", kind, id, exp, key)}`;
}

async function verify(use: "link" | "session", kind: Kind, token: string): Promise<{ id: number; key: string } | null> {
  const [id, exp, sig] = token.split(".");
  if (!sig || !(Number(exp) > now())) return null;
  const key = await linkKey(kind, Number(id));
  return key && safeEqual(sig, mac(use, kind, Number(id), Number(exp), key)) ? { id: Number(id), key } : null;
}

/** Sprawdza link z e-maila i zapisuje ciasteczko sesji. */
export async function enter(kind: Kind, token: string): Promise<boolean> {
  const ok = await verify("link", kind, token);
  if (!ok) return false;
  const exp = now() + SESSION_DAYS * 86400;
  (await cookies()).set(cookieName(kind), `${ok.id}.${exp}.${mac("session", kind, ok.id, exp, ok.key)}`, {
    // „lax”, bo wejście następuje z linku w poczcie; akcje serwera i tak sprawdzają pochodzenie żądania.
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400,
  });
  return true;
}

export async function leave(kind: Kind): Promise<void> {
  (await cookies()).delete(cookieName(kind));
}

async function sessionId(kind: Kind): Promise<number | null> {
  const value = (await cookies()).get(cookieName(kind))?.value;
  return value ? ((await verify("session", kind, value))?.id ?? null) : null;
}

export const currentCarerId = () => sessionId("carer");

export type AgencySession = { offerId: number; name: string; plan: PlanKey };
export async function currentAgency(): Promise<AgencySession | null> {
  const id = await sessionId("agency");
  if (!id) return null;
  const { rows } = await pool.query("SELECT id, name, plan FROM offers WHERE id = $1", [id]);
  return rows[0] ? { offerId: id, name: rows[0].name, plan: isPlan(rows[0].plan) ? rows[0].plan : "free" } : null;
}
