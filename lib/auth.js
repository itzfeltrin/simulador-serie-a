import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { db } from './db';

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = 'session';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 dias

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  const [salt, hashHex] = stored.split(':');
  const hash = await scryptAsync(password, salt, 64);
  const storedHash = Buffer.from(hashHex, 'hex');
  return hash.length === storedHash.length && timingSafeEqual(hash, storedHash);
}

export async function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  const client = await db();
  await client.execute({
    sql: 'INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)',
    args: [token, userId, expiresAt],
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(expiresAt),
  });
  return token;
}

export async function getSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const client = await db();
  const result = await client.execute({
    sql: `SELECT users.id, users.email, sessions.expires_at
          FROM sessions JOIN users ON users.id = sessions.user_id
          WHERE sessions.token = ?`,
    args: [token],
  });
  const row = result.rows[0];
  if (!row) return null;
  if (new Date(row.expires_at) < new Date()) {
    await client.execute({ sql: 'DELETE FROM sessions WHERE token = ?', args: [token] });
    return null;
  }
  return { userId: row.id, email: row.email };
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const client = await db();
    await client.execute({ sql: 'DELETE FROM sessions WHERE token = ?', args: [token] });
  }
  jar.delete(SESSION_COOKIE);
}
