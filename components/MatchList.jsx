import { matchKey } from '../lib/standings';
import { MatchRow } from './MatchRow';

export function MatchList({ matches, teamsById, predictions, onPredictionChange }) {
  return (
    <ul className="match-list">
      {matches.map((match) => (
        <MatchRow
          key={matchKey(match)}
          match={match}
          teamsById={teamsById}
          prediction={predictions[matchKey(match)]}
          onPredictionChange={onPredictionChange}
        />
      ))}
    </ul>
  );
}
