// Formatowanie zleceń bez dostępu do bazy – można importować w komponentach klienta.
import type { Job } from "./jobs";

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

const eurFmt = (n: number) => new Intl.NumberFormat("pl-PL").format(n) + " €";

/** Stawka słownie do list i kart, np. „2 100 – 2 400 €”. */
export function jobPay(j: Pick<Job, "payMin" | "payMax">): string | null {
  if (j.payMin !== null && j.payMax !== null && j.payMin !== j.payMax) return `${eurFmt(j.payMin)} – ${eurFmt(j.payMax)}`;
  const v = j.payMax ?? j.payMin;
  if (v === null) return null;
  return j.payMin === null ? `do ${eurFmt(v)}` : j.payMax === null ? `od ${eurFmt(v)}` : eurFmt(v);
}

/** Data RRRR-MM-DD po polsku, np. „5 stycznia 2027”. */
export function plDate(d: string): string {
  if (!isDate(d)) return d;
  return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d + "T00:00:00Z"));
}
