// Schemat bazy. Wykonywany przy każdym starcie serwera, więc każda zmiana musi być idempotentna.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS offers (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  website     TEXT NOT NULL DEFAULT '',
  city        TEXT NOT NULL DEFAULT '',
  contracts   TEXT[] NOT NULL DEFAULT '{}',
  pay_min     INTEGER CHECK (pay_min >= 0),
  pay_max     INTEGER CHECK (pay_max >= pay_min),
  german      SMALLINT CHECK (german BETWEEN 0 AND 3),
  rotation    TEXT NOT NULL DEFAULT '',
  bonus       TEXT NOT NULL DEFAULT '',
  verified    TEXT NOT NULL DEFAULT '',
  source      TEXT NOT NULL DEFAULT '',
  notes       TEXT NOT NULL DEFAULT '',
  travel      BOOLEAN NOT NULL DEFAULT FALSE,
  a1          BOOLEAN NOT NULL DEFAULT FALSE,
  example     BOOLEAN NOT NULL DEFAULT FALSE,
  promoted    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uzupełnienia dla baz utworzonych przez starsze wersje.
ALTER TABLE offers ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS pay_note TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS contract_note TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS insurance TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS travel_note TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS support TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS housing TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ALTER COLUMN pay_min DROP NOT NULL;
ALTER TABLE offers ALTER COLUMN pay_max DROP NOT NULL;
ALTER TABLE offers ALTER COLUMN german DROP NOT NULL;
ALTER TABLE offers ALTER COLUMN german DROP DEFAULT;

-- Zgłoszenia z formularza na stronie. Te kolumny nigdy nie trafiają do publicznych widoków ani API.
ALTER TABLE offers ADD COLUMN IF NOT EXISTS origin TEXT NOT NULL DEFAULT 'admin';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS submitter_role TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS submitter_email TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS ip_hash TEXT;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS affiliated BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS zus_avg BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS apply_url TEXT NOT NULL DEFAULT '';
-- Data, kiedy agencja potwierdziła swoje dane (znaczek przy ofercie), i logo wgrane w panelu.
ALTER TABLE offers ADD COLUMN IF NOT EXISTS confirmed TEXT NOT NULL DEFAULT '';
ALTER TABLE offers ADD COLUMN IF NOT EXISTS logo BYTEA;
ALTER TABLE offers ADD COLUMN IF NOT EXISTS logo_type TEXT NOT NULL DEFAULT '';

-- Opinie opiekunek. Nowe czekają na sprawdzenie (published = false); ip_hash służy tylko do limitu i znika po 30 dniach.
-- Od listopada 2026 r. autorka nie pracuje w Antczak Care – zdejmujemy oznaczenie „Tu pracuje autorka serwisu”.
UPDATE offers SET affiliated = FALSE WHERE affiliated AND name = 'Antczak Care';
-- 28.11.2026: aktualne warunki od Active Intercare (e-mail od agencji). Warunek na datę weryfikacji, żeby nie nadpisać późniejszych zmian z panelu.
UPDATE offers SET pay_min = 1900, pay_max = 2600, pay_note = '1 900–2 600 € netto/mies., zależnie od zlecenia (informacja od agencji).',
  contracts = '{de}', contract_note = 'Zatrudnienie w modelu niemieckim.',
  insurance = 'Ubezpieczenie społeczne w Niemczech (model niemiecki).',
  notes = 'Agencja deklaruje sprawdzone miejsca zleceń.', verified = '2026-11-28',
  source = source || ' | informacja od agencji (e-mail, 28.11.2026)', updated_at = now()
  WHERE name = 'Active Intercare' AND verified < '2026-11-28';
UPDATE offers SET pay_note = '1 900–2 600 € netto/mies., zależnie od zlecenia (informacja od agencji).'
  WHERE name = 'Active Intercare' AND pay_note LIKE 'Według informacji od agencji:%';

-- 02.12.2026: dopisana Pflege mit Herzen 24 (Bydgoszcz) – tylko sprawdzone fakty, bez stawek.
INSERT INTO offers (name, description, city, pay_note, verified, source, notes)
  SELECT 'Pflege mit Herzen 24',
    'Agencja z Bydgoszczy kierująca opiekunki do pracy w Niemczech (w dokumentach skrót PmH). Brak sprawdzonych danych o warunkach pracy.',
    'Bydgoszcz', 'Brak sprawdzonych danych o stawce.', '2026-12-02',
    'Rejestr Agencji Zatrudnienia KRAZ (stor.praca.gov.pl), sprawdzenie 02.12.2026',
    'Nie znaleźliśmy tej agencji w Rejestrze Agencji Zatrudnienia (KRAZ) pod tą nazwą (stan na 02.12.2026). Przed wyjazdem poproś agencję o numer wpisu do KRAZ i sprawdź go na stor.praca.gov.pl.'
  WHERE EXISTS (SELECT 1 FROM offers) AND NOT EXISTS (SELECT 1 FROM offers WHERE name = 'Pflege mit Herzen 24');

UPDATE offers SET description = 'Agencja z Bydgoszczy kierująca opiekunki do pracy w Niemczech (w dokumentach skrót PmH). Uwaga: nie znaleźliśmy jej w rejestrze agencji zatrudnienia KRAZ (stan na 02.12.2026). Przed wyjazdem poproś o numer wpisu do KRAZ.', updated_at = now()
  WHERE name = 'Pflege mit Herzen 24' AND description = 'Agencja z Bydgoszczy kierująca opiekunki do pracy w Niemczech (w dokumentach skrót PmH). Brak sprawdzonych danych o warunkach pracy.';

CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL PRIMARY KEY,
  offer_id    INTEGER NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  nickname    TEXT NOT NULL DEFAULT '',
  worked      TEXT NOT NULL DEFAULT '',
  body        TEXT NOT NULL,
  published   BOOLEAN NOT NULL DEFAULT FALSE,
  reported    BOOLEAN NOT NULL DEFAULT FALSE,
  ip_hash     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Odpowiedź agencji pod opinią, wpisywana w panelu.
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reply TEXT NOT NULL DEFAULT '';
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reply_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS reviews_offer_idx ON reviews (offer_id) WHERE published;
-- Zamówienia płatnych pakietów z podstrony /cennik. Nie trafiają do publicznych widoków ani API.
CREATE TABLE IF NOT EXISTS orders (
  id            SERIAL PRIMARY KEY,
  package       TEXT NOT NULL,
  agency        TEXT NOT NULL,
  company       TEXT NOT NULL,
  nip           TEXT NOT NULL DEFAULT '',
  address       TEXT NOT NULL DEFAULT '',
  contact_name  TEXT NOT NULL,
  phone         TEXT NOT NULL DEFAULT '',
  email         TEXT NOT NULL,
  apply_url     TEXT NOT NULL DEFAULT '',
  start_date    TEXT NOT NULL DEFAULT '',
  notes         TEXT NOT NULL DEFAULT '',
  billing       TEXT NOT NULL DEFAULT 'monthly',
  status        TEXT NOT NULL DEFAULT 'new',
  ip_hash       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS billing TEXT NOT NULL DEFAULT 'monthly';
-- Kliknięcia przycisku „Aplikuj” (licznik miesięczny, bez danych osobowych) – do raportów dla agencji.
CREATE TABLE IF NOT EXISTS apply_clicks (
  offer_id  INTEGER NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  month     TEXT NOT NULL,
  clicks    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (offer_id, month)
);
-- Pakiet agencji (free / standard / premium) – ustawiany w panelu; decyduje o limicie zleceń.
ALTER TABLE offers ADD COLUMN IF NOT EXISTS plan TEXT NOT NULL DEFAULT 'free';
-- Zlecenia (oferty pracy) publikowane przez agencje. Zgłoszenia z formularza czekają na sprawdzenie (published = false).
-- submitter_email i ip_hash nigdy nie trafiają do publicznych widoków; ip_hash znika po 30 dniach.
CREATE TABLE IF NOT EXISTS jobs (
  id              SERIAL PRIMARY KEY,
  offer_id        INTEGER REFERENCES offers(id) ON DELETE CASCADE,
  agency_name     TEXT NOT NULL DEFAULT '',
  title           TEXT NOT NULL,
  location        TEXT NOT NULL DEFAULT '',
  start_date      TEXT NOT NULL DEFAULT '',
  duration        TEXT NOT NULL DEFAULT '',
  pay_min         INTEGER CHECK (pay_min > 0),
  pay_max         INTEGER CHECK (pay_max > 0),
  pay_note        TEXT NOT NULL DEFAULT '',
  german          SMALLINT CHECK (german BETWEEN 0 AND 3),
  contract        TEXT NOT NULL DEFAULT '',
  travel          BOOLEAN NOT NULL DEFAULT FALSE,
  driving         BOOLEAN NOT NULL DEFAULT FALSE,
  patient         TEXT NOT NULL DEFAULT '',
  duties          TEXT NOT NULL DEFAULT '',
  housing         TEXT NOT NULL DEFAULT '',
  description     TEXT NOT NULL DEFAULT '',
  apply_url       TEXT NOT NULL DEFAULT '',
  contact         TEXT NOT NULL DEFAULT '',
  featured        BOOLEAN NOT NULL DEFAULT FALSE,
  published       BOOLEAN NOT NULL DEFAULT FALSE,
  expires_on      DATE,
  origin          TEXT NOT NULL DEFAULT 'admin',
  submitter_email TEXT NOT NULL DEFAULT '',
  ip_hash         TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS jobs_offer_idx ON jobs (offer_id) WHERE published;
-- Kliknięcia „Aplikuj” przy zleceniach (sama liczba na miesiąc, bez danych osobowych).
CREATE TABLE IF NOT EXISTS job_clicks (
  job_id  INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  month   TEXT NOT NULL,
  clicks  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (job_id, month)
);
CREATE TABLE IF NOT EXISTS ads (id SERIAL PRIMARY KEY, offer_id INTEGER NOT NULL REFERENCES offers(id) ON DELETE CASCADE, headline TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', cta TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', theme TEXT NOT NULL DEFAULT 'navy', image BYTEA, image_type TEXT NOT NULL DEFAULT '', on_home BOOLEAN NOT NULL DEFAULT TRUE, on_jobs BOOLEAN NOT NULL DEFAULT TRUE, starts_on DATE, ends_on DATE, published BOOLEAN NOT NULL DEFAULT FALSE, notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ad_stats (ad_id INTEGER NOT NULL REFERENCES ads(id) ON DELETE CASCADE, month TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (ad_id, month));
-- Lista chętnych opiekunek (zapis przed uruchomieniem profili). Bez danych o zdrowiu.
CREATE TABLE IF NOT EXISTS waitlist (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  german      TEXT NOT NULL DEFAULT '',
  experience  TEXT NOT NULL DEFAULT '',
  available   TEXT NOT NULL DEFAULT '',
  note        TEXT NOT NULL DEFAULT '',
  source      TEXT NOT NULL DEFAULT '',
  contacted   BOOLEAN NOT NULL DEFAULT FALSE,
  ip_hash     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Proste ustawienia serwisu zmieniane w panelu (np. włączenie profili opiekunek).
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
-- Profile opiekunek. Publiczne są tylko: niemiecki, doświadczenie, termin wyjazdu i prawo jazdy.
-- Imię, telefon, e-mail, opis i CV widzi wyłącznie agencja z pakietem, której opiekunka na to pozwoliła.
CREATE TABLE IF NOT EXISTS carers (
  id             SERIAL PRIMARY KEY,
  name           TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT NOT NULL,
  german         TEXT NOT NULL,
  experience     TEXT NOT NULL,
  available_from TEXT NOT NULL DEFAULT '',
  driving        BOOLEAN NOT NULL DEFAULT FALSE,
  about          TEXT NOT NULL DEFAULT '',
  cv             BYTEA,
  cv_type        TEXT NOT NULL DEFAULT '',
  confirmed      BOOLEAN NOT NULL DEFAULT FALSE,
  visible        BOOLEAN NOT NULL DEFAULT FALSE,
  blocked        BOOLEAN NOT NULL DEFAULT FALSE,
  link_key       TEXT NOT NULL,
  link_sent_at   TIMESTAMPTZ,
  consent_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_hash        TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS carers_email_idx ON carers (lower(email));
-- Dostęp agencji do panelu: jeden adres e-mail na agencję, wpisywany przez właściciela serwisu.
CREATE TABLE IF NOT EXISTS agency_access (
  offer_id     INTEGER PRIMARY KEY REFERENCES offers(id) ON DELETE CASCADE,
  email        TEXT NOT NULL,
  link_key     TEXT NOT NULL,
  link_sent_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS agency_access_email_idx ON agency_access (lower(email));
-- Prośby agencji o kontakt: pending → accepted / declined. Decyduje opiekunka i może zmienić zdanie.
CREATE TABLE IF NOT EXISTS contact_requests (
  id         SERIAL PRIMARY KEY,
  carer_id   INTEGER NOT NULL REFERENCES carers(id) ON DELETE CASCADE,
  offer_id   INTEGER NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  message    TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ,
  UNIQUE (carer_id, offer_id)
);
CREATE INDEX IF NOT EXISTS contact_requests_offer_idx ON contact_requests (offer_id, created_at);
`;
