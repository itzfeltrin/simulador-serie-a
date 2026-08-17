import { comparePrediction } from './standings';

// 3 pts por cravar o placar, 1 pt por acertar só o resultado (V/E/D).
const POINTS = { exact: 3, outcome: 1, miss: 0 };

// Recebe as previsões de todos os usuários (join com `users`) e monta o
// ranking comparando cada palpite com o resultado real das partidas já
// finalizadas em `season`. Palpites de jogos ainda não disputados, ou sem
// placar completo, são ignorados (não dá pra avaliar ainda).
export function computeLeaderboard(season, predictionRows) {
  const matchByKey = new Map();
  for (const match of season.matches) {
    matchByKey.set(`${match.round}:${match.home}:${match.away}`, match);
  }

  const byEmail = new Map();
  for (const row of predictionRows) {
    const match = matchByKey.get(`${row.round}:${row.home}:${row.away}`);
    if (!match) continue;

    const comparison = comparePrediction(match, {
      homeGoals: row.home_goals,
      awayGoals: row.away_goals,
    });
    if (!comparison) continue;

    const entry =
      byEmail.get(row.email) ??
      { email: row.email, exact: 0, outcome: 0, miss: 0, evaluated: 0 };
    entry.evaluated += 1;
    entry[comparison.verdict] += 1;
    byEmail.set(row.email, entry);
  }

  return [...byEmail.values()]
    .map((entry) => ({
      ...entry,
      points: entry.exact * POINTS.exact + entry.outcome * POINTS.outcome,
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.exact - a.exact ||
        b.evaluated - a.evaluated ||
        a.email.localeCompare(b.email)
    );
}
