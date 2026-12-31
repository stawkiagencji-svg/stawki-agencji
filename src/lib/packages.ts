// Cennik pakietów. Bez zależności od bazy, więc można go importować także w komponentach przeglądarki.
/** Płatne pakiety. Ceny w zł miesięcznie; `founder` to cena założycielska (−30%) dla pierwszych agencji. */
export const PACKAGES = {
  standard: {
    name: "Standard",
    regular: 199,
    founder: 139,
    features: [
      "Logo agencji przy ofercie",
      "Przycisk „Aplikuj” do Twojego formularza",
      "Znaczek „Dane potwierdzone przez agencję”",
      "Do 5 aktywnych zleceń w zakładce „Zlecenia”",
      "Zmiany danych wprowadzamy w 48 h",
    ],
  },
  premium: {
    name: "Premium",
    regular: 449,
    founder: 314,
    features: [
      "Wszystko z pakietu Standard",
      "Oferta promowana na górze listy",
      "Reklama agencji na naszej stronie – baner przygotowany przez nas",
      "Zlecenia bez limitu, wyróżnione na górze zakładki „Zlecenia”",
      "Post o agencji na naszym Facebooku 1× w miesiącu",
      "Zmiany danych w 24 h",
    ],
  },
} as const;
export type PackageKey = keyof typeof PACKAGES;

export const FREE_FEATURES = [
  "Agencja na liście i w porównaniu", "Opinie opiekunek", "Odpowiedzi agencji pod opiniami", "Dane sprawdzane przez nas co 1–2 miesiące",
  "1 aktywne zlecenie w zakładce „Zlecenia”",
];

/** Pakiet agencji zapisany przy jej wpisie: decyduje o limicie zleceń. */
export const PLANS = { free: "Podstawowy", standard: "Standard", premium: "Premium" } as const;
export type PlanKey = keyof typeof PLANS;
/** Ile zleceń agencja może mieć jednocześnie aktywnych; null = bez limitu. */
export const JOB_LIMITS: Record<PlanKey, number | null> = { free: 1, standard: 5, premium: null };
/** Ile dni zlecenie jest widoczne po publikacji albo przedłużeniu. */
export const JOB_DAYS = 30;
/** Ile próśb o kontakt z opiekunkami agencja może wysłać w miesiącu kalendarzowym; 0 = brak dostępu, null = bez limitu. */
export const CONTACT_LIMITS: Record<PlanKey, number | null> = { free: 0, standard: 10, premium: null };
/** Punkty cennika pokazywane dopiero po uruchomieniu profili opiekunek. */
export const PROFILE_FEATURES: Record<PlanKey, string> = {
  free: "Podgląd skrótów profili opiekunek",
  standard: "Kontakt i CV opiekunek: do 10 próśb miesięcznie",
  premium: "Kontakt i CV opiekunek: prośby bez limitu",
};
export const isPlan = (p: string): p is PlanKey => p in PLANS;
export const FOUNDER_SLOTS = 20;
export const FOUNDER_MONTHS = 12;
export const TRIAL_DAYS = 30;

export const BILLING = { monthly: "Miesięcznie", yearly: "Rocznie z góry (12 miesięcy w cenie 10)" } as const;
export type Billing = keyof typeof BILLING;

export const ORDER_STATUSES = { new: "Nowe", active: "Aktywne", ended: "Zakończone" } as const;
export type OrderStatus = keyof typeof ORDER_STATUSES;
