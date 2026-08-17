import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { hashPassword, createSession } from '../../../../lib/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const { email, password } = await request.json();

  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'E-mail inválido.' }, { status: 400 });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return NextResponse.json(
      { error: 'A senha precisa ter pelo menos 6 caracteres.' },
      { status: 400 }
    );
  }

  const client = await db();
  const existing = await client.execute({
    sql: 'SELECT id FROM users WHERE email = ?',
    args: [email],
  });
  if (existing.rows.length > 0) {
    return NextResponse.json({ error: 'Já existe uma conta com esse e-mail.' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const result = await client.execute({
    sql: 'INSERT INTO users (email, password_hash) VALUES (?, ?)',
    args: [email, passwordHash],
  });
  await createSession(Number(result.lastInsertRowid));

  return NextResponse.json({ email });
}
