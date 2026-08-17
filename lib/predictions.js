import { db } from './db';

export async function getAllPredictionsWithEmail() {
  const client = await db();
  const result = await client.execute(
    `SELECT u.email, p.round, p.home, p.away, p.home_goals, p.away_goals
     FROM predictions p
     JOIN users u ON u.id = p.user_id`
  );
  return result.rows;
}

export async function getPredictionsForUser(userId) {
  const client = await db();
  const result = await client.execute({
    sql: 'SELECT round, home, away, home_goals, away_goals FROM predictions WHERE user_id = ?',
    args: [userId],
  });

  const predictions = {};
  for (const row of result.rows) {
    const key = `${row.round}:${row.home}:${row.away}`;
    predictions[key] = {
      homeGoals: row.home_goals === null ? '' : String(row.home_goals),
      awayGoals: row.away_goals === null ? '' : String(row.away_goals),
    };
  }
  return predictions;
}
