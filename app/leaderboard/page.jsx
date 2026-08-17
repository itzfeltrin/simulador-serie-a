import Link from 'next/link';
import { redirect } from 'next/navigation';
import season from '../../data/season.json';
import { getSession } from '../../lib/auth';
import { getAllPredictionsWithEmail } from '../../lib/predictions';
import { computeLeaderboard } from '../../lib/leaderboard';

export default async function LeaderboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const rows = await getAllPredictionsWithEmail();
  const leaderboard = computeLeaderboard(season, rows);

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-top">
          <div>
            <h1>Ranking de palpites</h1>
            <p>3 pontos por cravar o placar, 1 ponto por acertar só o resultado (V/E/D).</p>
          </div>
          <div className="user-bar">
            <span>{session.email}</span>
            <Link href="/">Voltar</Link>
          </div>
        </div>
      </header>

      <section className="panel">
        <h2 className="panel-title">Ranking</h2>
        {leaderboard.length === 0 ? (
          <p style={{ padding: 16, color: 'var(--text-muted)' }}>
            Ninguém tem palpites em jogos já finalizados ainda.
          </p>
        ) : (
          <div className="standings-wrap">
            <table className="standings leaderboard-table">
              <thead>
                <tr>
                  <th className="col-pos">#</th>
                  <th className="col-club">Usuário</th>
                  <th title="Pontos">Pts</th>
                  <th title="Placar cravado">🎯</th>
                  <th title="Resultado certo, placar errado">✅</th>
                  <th title="Errou o palpite">❌</th>
                  <th title="Palpites avaliados">Avaliados</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr key={entry.email} className={entry.email === session.email ? 'me' : ''}>
                    <td className="col-pos">{index + 1}</td>
                    <td className="col-club">{entry.email}</td>
                    <td>
                      <strong>{entry.points}</strong>
                    </td>
                    <td>{entry.exact}</td>
                    <td>{entry.outcome}</td>
                    <td>{entry.miss}</td>
                    <td>{entry.evaluated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
