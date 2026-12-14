import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Кэш соединения через globalThis, чтобы hot-reload не открывал БД заново.
declare global {
  // eslint-disable-next-line no-var
  var __ca_db: Database.Database | undefined;
}

function init(): Database.Database {
  const db =
    globalThis.__ca_db ??
    new Database(path.join(DATA_DIR, "chinese_agent.db"));
  globalThis.__ca_db = db;

  db.pragma("journal_mode = WAL");
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      username      TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      goals         TEXT NOT NULL DEFAULT '[]',
      level         TEXT NOT NULL DEFAULT 'beginner',
      hsk_level     INTEGER,
      experience    TEXT NOT NULL DEFAULT '',
      created_at    TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token      TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plans (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      goals       TEXT NOT NULL,
      level       TEXT NOT NULL,
      hsk_level   INTEGER,
      experience  TEXT NOT NULL DEFAULT '',
      plan_json   TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS test_results (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      section_id  TEXT NOT NULL,
      score       INTEGER NOT NULL,
      total       INTEGER NOT NULL,
      passed      INTEGER NOT NULL,
      created_at  TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
  return db;
}

export const db = init();