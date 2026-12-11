// Cennik pakietów. Bez zależności od bazy, więc można go importować także w komponentach przeglądarki.
/** Płatne pakiety. Ceny w zł miesięcznie; `founder` to cena założycielska (−30%) dla pierwszych agencji. */
export const PACKAGES = {
  standard: {
    name: "Standard",
    regular: 299,
    founder: 209,
    features: [
      "Logo agencji przy ofercie",
      "Przycisk „Aplikuj” do Twojego formularza",
      "Znaczek „Dane potwierdzone przez agencję”",
      "Zmiany danych wprowadzamy w 48 h",
    ],
  },
  premium: {
    name: "Premium",
    regular: 699,
    founder: 489,
    features: [
      "Wszystko z pakietu Standard",
      "Oferta promowana na górze listy",
      "Post o agencji na naszym Facebooku 1× w miesiącu",
      "Odpowiedzi agencji pod opiniami",
      "Zmiany danych w 24 h",
    ],
  },
  partner: {
    name: "Partner",
    regular: 1490,
    founder: 1040,
    features: [
      "Wszystko z pakietu Premium",
      "Film o agencji raz na kwartał",
      "2 posty o agencji na naszym Facebooku w miesiącu",
      "Agencja polecana w filmach i poradach dla opiekunek",
      "Miesięczny raport kliknięć „Aplikuj”",
    ],
  },
} as const;
export type PackageKey = keyof typeof PACKAGES;

export const FREE_FEATURES = ["Agencja na liście i w porównaniu", "Opinie opiekunek", "Dane sprawdzane przez nas co 1–2 miesiące"];
export const FOUNDER_SLOTS = 10;
export const FOUNDER_MONTHS = 12;
export const TRIAL_DAYS = 30;

/** Usługi jednorazowe (ceny w zł). */
export const EXTRAS = [
  { name: "Film o agencji (do 60 s, na nasze kanały i dla agencji)", price: 790 },
  { name: "Post sponsorowany na naszym Facebooku", price: 290 },
] as const;

export const BILLING = { monthly: "Miesięcznie", yearly: "Rocznie z góry (12 miesięcy w cenie 10)" } as const;
export type Billing = keyof typeof BILLING;

export const ORDER_STATUSES = { new: "Nowe", active: "Aktywne", ended: "Zakończone" } as const;
export type OrderStatus = keyof typeof ORDER_STATUSES;
