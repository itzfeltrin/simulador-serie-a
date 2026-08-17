import { motion } from 'motion/react';

export function StandingsTable({ standings, compare, zones }) {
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
        {standings.map((team, index) => {
          const position = index + 1;
          const real = compare?.byId[team.id];
          return (
            <motion.tr
              key={team.id}
              layout
              layoutId={team.id}
              transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              className={zoneClass(position, zones)}
            >
              <td className="col-pos">
                {position}
                <Diff simValue={position} realValue={real?.position} invert />
              </td>
              <td className="col-club">{team.name}</td>
              <td>
                <strong>{team.pts}</strong>
              </td>
              <td>{team.j}</td>
              <td>
                {team.v}
                <Diff simValue={team.v} realValue={real?.v} />
              </td>
              <td>
                {team.d}
                <Diff simValue={team.d} realValue={real?.d} />
              </td>
              <td>
                {team.l}
                <Diff simValue={team.l} realValue={real?.l} invert />
              </td>
              <td>
                {team.gf}
                <Diff simValue={team.gf} realValue={real?.gf} />
              </td>
              <td>
                {team.ga}
                <Diff simValue={team.ga} realValue={real?.ga} invert />
              </td>
              <td>
                {team.gd > 0 ? `+${team.gd}` : team.gd}
                <Diff simValue={team.gd} realValue={real?.gd} />
              </td>
            </motion.tr>
          );
        })}
      </tbody>
    </table>
  );
}

// Mostra, à direita do valor da tabela simulada, uma seta + a diferença pro
// valor real correspondente (mesma cor, fonte menor): ▲ quando o real é
// maior, ▼ quando é menor (nada quando são iguais ou não há dado de
// comparação). `invert` marca colunas onde um valor real maior é ruim pro
// time (colocação, derrotas, gols contra) — nessas, ▲ fica vermelho e ▼ verde.
function Diff({ simValue, realValue, invert = false }) {
  if (realValue === undefined || realValue === null || realValue === simValue) return null;
  const realIsBigger = realValue > simValue;
  const isGood = invert ? !realIsBigger : realIsBigger;
  const diff = Math.abs(realValue - simValue);
  return (
    <span
      className={`diff-indicator ${isGood ? 'diff-good' : 'diff-bad'}`}
      title={`Na tabela real: ${realValue}`}
    >
      {realIsBigger ? '▲' : '▼'}
      {diff}
    </span>
  );
}

// `zones` vem da API (season.zones), com os ranges de posição reais da
// competição — nada de cortes chutados aqui.
function zoneClass(position, zones) {
  const zone = zones?.find((z) => position >= z.from && position <= z.to);
  return zone ? `zone-${zone.key}` : '';
}
