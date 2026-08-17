import { useMemo, useState } from 'react';
import season from './data/season.json';
import { usePredictions } from './hooks/usePredictions';
import { computeRealStandings, computeSimulatedStandings } from './lib/standings';
import { StandingsTable } from './components/StandingsTable';
import { RoundSelector } from './components/RoundSelector';
import { MatchList } from './components/MatchList';
import './App.css';

const teamsById = Object.fromEntries(season.teams.map((t) => [t.id, t]));

function App() {
  const [round, setRound] = useState(season.currentRound);
  const [tableMode, setTableMode] = useState('simulado');
  const { predictions, setPrediction } = usePredictions();

  const realStandings = useMemo(() => computeRealStandings(season), []);
  const simulatedStandings = useMemo(
    () => computeSimulatedStandings(season, predictions),
    [predictions]
  );
  const standings = tableMode === 'real' ? realStandings : simulatedStandings;
  const roundMatches = useMemo(
    () => season.matches.filter((m) => m.round === round),
    [round]
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Simulador Brasileirão Série A</h1>
        <p>
          Tabela real até a rodada {season.currentRound - 1} de {season.totalRounds}. Simule os
          jogos das próximas rodadas e veja o impacto na classificação.
        </p>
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
            <StandingsTable standings={standings} />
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
            <h2 className="panel-title" style={{ padding: 0, background: 'none', color: 'inherit' }}>
              Jogos
            </h2>
            <RoundSelector round={round} minRound={1} maxRound={season.totalRounds} onChange={setRound} />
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

export default App;
