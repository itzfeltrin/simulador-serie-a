'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePredictions } from '../hooks/usePredictions';
import { computeRealStandings, computeSimulatedStandings } from '../lib/standings';
import { StandingsTable } from './StandingsTable';
import { RoundSelector } from './RoundSelector';
import { MatchList } from './MatchList';

export function SimulatorApp({ season, initialPredictions, userEmail }) {
  const router = useRouter();
  const [round, setRound] = useState(season.currentRound);
  const [tableMode, setTableMode] = useState('simulado');
  const { predictions, setPrediction } = usePredictions(initialPredictions);

  const teamsById = useMemo(
    () => Object.fromEntries(season.teams.map((t) => [t.id, t])),
    [season]
  );
  const realStandings = useMemo(() => computeRealStandings(season), [season]);
  const simulatedStandings = useMemo(
    () => computeSimulatedStandings(season, predictions),
    [season, predictions]
  );
  const standings = tableMode === 'real' ? realStandings : simulatedStandings;
  // Só faz sentido comparar "minha simulação" com a realidade — na aba "Tabela
  // real" a comparação seria sempre igual a si mesma.
  const compare = useMemo(() => {
    if (tableMode !== 'simulado') return null;
    const byId = {};
    realStandings.forEach((team, index) => {
      byId[team.id] = { ...team, position: index + 1 };
    });
    return { byId };
  }, [tableMode, realStandings]);
  const roundMatches = useMemo(
    () => season.matches.filter((m) => m.round === round),
    [season, round]
  );

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-top">
          <div>
            <h1>Simulador Brasileirão Série A</h1>
            <p>
              Tabela real até a rodada {season.currentRound - 1} de {season.totalRounds}. Simule
              os jogos das próximas rodadas e veja o impacto na classificação.
            </p>
          </div>
          <div className="user-bar">
            <span>{userEmail}</span>
            <button type="button" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="layout">
        <section className="panel">
          <div className="round-panel-header">
            <h2
              className="panel-title"
              style={{ padding: 0, background: 'none', color: 'inherit' }}
            >
              Classificação
            </h2>
            <div className="table-mode-toggle">
              <button
                type="button"
                className={tableMode === 'simulado' ? 'active' : ''}
                onClick={() => setTableMode('simulado')}
              >
                Minha simulação
              </button>
              <button
                type="button"
                className={tableMode === 'real' ? 'active' : ''}
                onClick={() => setTableMode('real')}
              >
                Tabela real
              </button>
            </div>
          </div>
          <div className="standings-wrap">
            <StandingsTable standings={standings} compare={compare} />
          </div>
          <div className="legend">
            <span>
              <span className="swatch" style={{ background: 'var(--zone-liber)' }} /> Libertadores
              (fase de grupos)
            </span>
            <span>
              <span className="swatch" style={{ background: 'var(--zone-liber-pre)' }} />{' '}
              Libertadores (pré-libertadores)
            </span>
            <span>
              <span className="swatch" style={{ background: 'var(--zone-sula)' }} /> Sul-Americana
            </span>
            <span>
              <span className="swatch" style={{ background: 'var(--zone-rebaixamento)' }} />{' '}
              Rebaixamento
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="round-panel-header">
            <h2
              className="panel-title"
              style={{ padding: 0, background: 'none', color: 'inherit' }}
            >
              Jogos
            </h2>
            <RoundSelector
              round={round}
              minRound={1}
              maxRound={season.totalRounds}
              onChange={setRound}
            />
          </div>
          <MatchList
            matches={roundMatches}
            teamsById={teamsById}
            predictions={predictions}
            onPredictionChange={setPrediction}
          />
        </section>
      </div>
    </div>
  );
}
