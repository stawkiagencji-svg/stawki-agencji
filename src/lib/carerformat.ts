import { plDate } from "./jobformat";

/** Termin wyjazdu słownie; data z przeszłości oznacza „od zaraz”. */
export function availability(from: string): string {
  return !from || from <= new Date().toISOString().slice(0, 10) ? "Wolna od zaraz" : `Wolna od ${plDate(from)}`;
}
