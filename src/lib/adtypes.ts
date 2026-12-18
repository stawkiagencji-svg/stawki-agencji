// Stałe reklam bez dostępu do bazy – można importować w komponentach klienta.
export const AD_THEMES = { navy: "Granat", green: "Zieleń", gold: "Złoto", light: "Jasny" } as const;
export type AdTheme = keyof typeof AD_THEMES;
