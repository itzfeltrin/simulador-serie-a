export function StandingsTable({ standings }) {
  return (
    <table className="standings">
      <thead>
        <tr>
          <th className="col-pos">#</th>
          <th className="col-club">Clube</th>
          <th title="Pontos">P</th>
          <th title="Jogos">J</th>
          <th title="Vitórias">V</th>
          <th title="Empates">E</th>
          <th title="Derrotas">D</th>
          <th title="Gols pró">GP</th>
          <th title="Gols contra">GC</th>
          <th title="Saldo de gols">SG</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((team, index) => (
          <tr key={team.id} className={zoneClass(index)}>
            <td className="col-pos">{index + 1}</td>
            <td className="col-club">{team.name}</td>
            <td>
              <strong>{team.pts}</strong>
            </td>
            <td>{team.j}</td>
            <td>{team.v}</td>
            <td>{team.d}</td>
            <td>{team.l}</td>
            <td>{team.gf}</td>
            <td>{team.ga}</td>
            <td>{team.gd > 0 ? `+${team.gd}` : team.gd}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function zoneClass(index) {
  if (index < 4) return 'zone-libertadores';
  if (index < 6) return 'zone-libertadores-pre';
  if (index < 12) return 'zone-sula';
  if (index > 15) return 'zone-rebaixamento';
  return '';
}
