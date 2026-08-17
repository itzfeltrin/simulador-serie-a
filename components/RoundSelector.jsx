export function RoundSelector({ round, minRound, maxRound, onChange }) {
  return (
    <div className="round-selector">
      <button
        type="button"
        onClick={() => onChange(round - 1)}
        disabled={round <= minRound}
        aria-label="Rodada anterior"
      >
        −
      </button>
      <span className="round-label">Rodada {round}</span>
      <button
        type="button"
        onClick={() => onChange(round + 1)}
        disabled={round >= maxRound}
        aria-label="Próxima rodada"
      >
        +
      </button>
    </div>
  );
}
