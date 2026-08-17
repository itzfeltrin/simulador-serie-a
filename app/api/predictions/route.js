import { NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { getSession } from '../../../lib/auth';
import { getPredictionsForUser } from '../../../lib/predictions';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  const predictions = await getPredictionsForUser(session.userId);
  return NextResponse.json({ predictions });
}

export async function PUT(request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  const { round, home, away, homeGoals, awayGoals } = await request.json();
  if (!Number.isInteger(round) || typeof home !== 'string' || typeof away !== 'string') {
    return NextResponse.json({ error: 'Palpite inválido.' }, { status: 400 });
  }

  const toIntOrNull = (v) => {
    if (v === '' || v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 ? n : null;
  };

  const client = await db();
  await client.execute({
    sql: `INSERT INTO predictions (user_id, round, home, away, home_goals, away_goals, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT (user_id, round, home, away)
          DO UPDATE SET home_goals = excluded.home_goals, away_goals = excluded.away_goals, updated_at = CURRENT_TIMESTAMP`,
    args: [session.userId, round, home, away, toIntOrNull(homeGoals), toIntOrNull(awayGoals)],
  });

  return NextResponse.json({ ok: true });
}
