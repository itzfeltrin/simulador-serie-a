import { createClient } from '@libsql/client';

// Em produção (Vercel), TURSO_DATABASE_URL/TURSO_AUTH_TOKEN apontam pra um banco
// Turso real (libSQL na nuvem). Em desenvolvimento local, sem essas variáveis,
// caímos para um arquivo SQLite local (local.db) — mesmo client, zero setup.
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:./local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let ready;

async function ensureSchema() {
  if (!ready) {
    ready = client.batch(
      [
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id),
          expires_at TEXT NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS predictions (
          user_id INTEGER NOT NULL REFERENCES users(id),
          round INTEGER NOT NULL,
          home TEXT NOT NULL,
          away TEXT NOT NULL,
          home_goals INTEGER,
          away_goals INTEGER,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (user_id, round, home, away)
        )`,
      ],
      'write'
    );
  }
  await ready;
}

export async function db() {
  await ensureSchema();
  return client;
}
