import { NextResponse } from 'next/server';
import { db } from '../../../../lib/db';
import { verifyPassword, createSession } from '../../../../lib/auth';

export async function POST(request) {
  const { email, password } = await request.json();
  if (typeof email !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ error: 'E-mail e senha são obrigatórios.' }, { status: 400 });
  }

  const client = await db();
  const result = await client.execute({
    sql: 'SELECT id, password_hash FROM users WHERE email = ?',
    args: [email],
  });
  const user = result.rows[0];
  const invalid = () => NextResponse.json({ error: 'E-mail ou senha incorretos.' }, { status: 401 });

  if (!user) return invalid();
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) return invalid();

  await createSession(Number(user.id));
  return NextResponse.json({ email });
}
