import { comparePrediction, matchKey } from '../lib/standings';

const VERDICT_LABEL = {
  exact: '🎯 Cravou o placar',
  outcome: '✅ Acertou o resultado',
  miss: '❌ Errou o palpite',
};

export function MatchRow({ match, teamsById, prediction, onPredictionChange }) {
  const home = teamsById[match.home];
  const away = teamsById[match.away];
  const key = matchKey(match);

  const meta = formatMeta(match);

  if (match.finished) {
    const comparison = comparePrediction(match, prediction);
    return (
      <li className="match-row-wrap">
        {meta && <div className="match-meta">{meta}</div>}
        <div className="match-row finished">
          <span className="team home">{home.name}</span>
          <span className="score readonly">
            {match.homeGoals} <span className="sep">x</span> {match.awayGoals}
          </span>
          <span className="team away">{away.name}</span>
        </div>
        {comparison && (
          <div className={`prediction-compare ${comparison.verdict}`}>
            <span>
              Seu palpite: {comparison.guess.homeGoals} x {comparison.guess.awayGoals}
            </span>
            <span className="verdict">{VERDICT_LABEL[comparison.verdict]}</span>
          </div>
        )}
      </li>
    );
  }

  return (
    <li className="match-row-wrap">
      {meta && <div className="match-meta">{meta}</div>}
      <div className="match-row editable">
        <span className="team home">{home.name}</span>
        <span className="score inputs">
          <input
            type="number"
            min="0"
            inputMode="numeric"
            aria-label={`Placar de ${home.name}`}
            value={prediction?.homeGoals ?? ''}
            onChange={(e) => onPredictionChange(key, 'homeGoals', e.target.value)}
          />
          <span className="sep">x</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            aria-label={`Placar de ${away.name}`}
            value={prediction?.awayGoals ?? ''}
            onChange={(e) => onPredictionChange(key, 'awayGoals', e.target.value)}
          />
        </span>
        <span className="team away">{away.name}</span>
      </div>
    </li>
  );
}

function formatMeta(match) {
  if (!match.dateTime) return null;
  const date = new Date(match.dateTime);
  const dateLabel = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const timeLabel = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dateLabel} · ${timeLabel}${match.venue ? ` · ${match.venue}` : ''}`;
}
