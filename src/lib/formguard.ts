import { headers } from "next/headers";
import { sign } from "./auth";

const MIN_FILL_MS = 3000;
const MAX_FILL_MS = 1000 * 60 * 60 * 24;

/** Ochrona formularza przed botami: "bot" = udajemy sukces, tekst = komunikat, null = w porządku. minMs = 0 dla krótkich pól z autouzupełnianiem. */
export function checkForm(form: FormData, minMs = MIN_FILL_MS): string | null {
  if (String(form.get("company_url") ?? "")) return "bot";
  const [ts, mac] = String(form.get("t") ?? "").split(".");
  if (!ts || !mac || sign("form:" + ts) !== mac) return "Odśwież stronę i wyślij formularz ponownie.";
  const age = Date.now() - Number(ts);
  if (age < minMs) return "bot";
  return age > MAX_FILL_MS ? "Formularz wygasł. Odśwież stronę i wyślij go ponownie." : null;
}
export const formToken = () => { const ts = String(Date.now()); return `${ts}.${sign("form:" + ts)}`; };

export async function ipHash(): Promise<string> {
  const h = await headers();
  return sign("ip:" + ((h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown"));
}
export const isEmail = (v: string) => v.length <= 200 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(v);

export function formValues(form: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [k, v] of form) if (!k.startsWith("$") && typeof v === "string") values[k] = v;
  return values;
}
