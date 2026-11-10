import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { ACTIVITIES, DEMO_STUDENTS, DEMO_UNIVERSITIES, RANKS, REWARDS, SETTINGS } from "./seedData.js";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS ranks (
  level INTEGER PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL DEFAULT '',
  university TEXT NOT NULL DEFAULT '',
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('quiz', 'coding')),
  xp INTEGER NOT NULL CHECK (xp >= 0),
  coins INTEGER NOT NULL CHECK (coins >= 0),
  answer_key TEXT
);

-- Ledger: every XP / coin change is a row. Totals are SUMs, so they can never drift.
-- UNIQUE(user_id, source, ref_id) is what makes an award or redemption idempotent.
CREATE TABLE IF NOT EXISTS xp_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('activity', 'redeem', 'adjustment', 'seed')),
  ref_id TEXT NOT NULL,
  label TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  coins INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, source, ref_id)
);
CREATE INDEX IF NOT EXISTS idx_xp_events_user_time ON xp_events (user_id, created_at);

CREATE TABLE IF NOT EXISTS rewards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  cost INTEGER NOT NULL CHECK (cost > 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS redemptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id TEXT NOT NULL REFERENCES rewards(id),
  request_id TEXT NOT NULL,
  cost INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, request_id)
);

CREATE TABLE IF NOT EXISTS university_seed (name TEXT PRIMARY KEY, xp INTEGER NOT NULL);
`;

function seed(db) {
  const now = Date.now();
  db.transaction(() => {
    const setting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
    Object.entries(SETTINGS).forEach(([key, value]) => setting.run(key, value));

    const rank = db.prepare(`INSERT INTO ranks (level, title, description) VALUES (?, ?, ?)
      ON CONFLICT(level) DO UPDATE SET title = excluded.title, description = excluded.description`);
    RANKS.forEach((row) => rank.run(...row));

    const activity = db.prepare(`INSERT INTO activities (id, title, type, xp, coins, answer_key) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET title = excluded.title, type = excluded.type, xp = excluded.xp, coins = excluded.coins, answer_key = excluded.answer_key`);
    ACTIVITIES.forEach(([id, title, type, xp, coins, key]) => activity.run(id, title, type, xp, coins, key ? JSON.stringify(key) : null));

    const reward = db.prepare(`INSERT INTO rewards (id, name, icon, cost, sort_order) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name = excluded.name, icon = excluded.icon, cost = excluded.cost, sort_order = excluded.sort_order`);
    REWARDS.forEach(([id, name, icon, cost], index) => reward.run(id, name, icon, cost, index));

    const university = db.prepare("INSERT OR IGNORE INTO university_seed (name, xp) VALUES (?, ?)");
    DEMO_UNIVERSITIES.forEach(([name, xp]) => university.run(name, xp));

    const user = db.prepare("INSERT OR IGNORE INTO users (email, name, is_demo, created_at) VALUES (?, ?, 1, ?)");
    const event = db.prepare(`INSERT OR IGNORE INTO xp_events (user_id, source, ref_id, label, xp, coins, created_at)
      VALUES ((SELECT id FROM users WHERE email = ?), 'seed', 'demo', 'Demo history', ?, 0, ?)`);
    DEMO_STUDENTS.forEach(([name, xp], index) => {
      const email = `demo-${index + 1}@evocore.local`;
      user.run(email, name, now);
      event.run(email, xp, now);
    });
  })();
}

/** Opens (and creates, if needed) the SQLite database. Use ":memory:" for tests. */
export function openDb(path = process.env.DB_PATH || "server/data/evocore.db") {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  seed(db);
  return db;
}
