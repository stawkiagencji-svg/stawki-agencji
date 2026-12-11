// Publiczny adres strony. Domyślnie domena produkcyjna; zmienna NEXT_PUBLIC_SITE_URL może ją nadpisać (np. w testach).
// Nie bierzemy adresu z Vercela, bo bywa nim techniczny *.vercel.app, a adres trafia do regulaminu, sitemap i metadanych.
// Na Vercelu ignorujemy omyłkowo ustawiony adres lokalny (localhost).
const PRODUCTION_URL = "https://stawkiagencji.pl";
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const usable = fromEnv && !(process.env.VERCEL && /localhost|127\.0\.0\.1/.test(fromEnv));
export const SITE_URL = (usable ? fromEnv : PRODUCTION_URL).replace(/\/$/, "");
