CREATE TABLE IF NOT EXISTS leads (
  phone TEXT PRIMARY KEY NOT NULL,
  locale TEXT NOT NULL CHECK(locale IN ('fa','en')),
  consented_at TEXT NOT NULL
);
