export function matchKey(match) {
  return `${match.round}:${match.home}:${match.away}`;
}

export function toInt(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export function predictionScore(prediction) {
  if (!prediction) return null;
  const homeGoals = toInt(prediction.homeGoals);
  const awayGoals = toInt(prediction.awayGoals);
  if (homeGoals === null || awayGoals === null) return null;
  return { homeGoals, awayGoals };
}

function outcome(homeGoals, awayGoals) {
  if (homeGoals > awayGoals) return 'home';
  if (homeGoals < awayGoals) return 'away';
  return 'draw';
}

// Compara o palpite do usuário com o resultado real de uma partida já finalizada.
// 'exact': placar cravado; 'outcome': acertou o resultado (V/E/D) mas não o placar; 'miss': errou.
export function comparePrediction(match, prediction) {
  if (!match.finished) return null;
  const guess = predictionScore(prediction);
  if (!guess) return null;
  const real = { homeGoals: match.homeGoals, awayGoals: match.awayGoals };
  if (guess.homeGoals === real.homeGoals && guess.awayGoals === real.awayGoals) {
    return { verdict: 'exact', guess };
  }
  if (outcome(guess.homeGoals, guess.awayGoals) === outcome(real.homeGoals, real.awayGoals)) {
    return { verdict: 'outcome', guess };
  }
  return { verdict: 'miss', guess };
}

function emptyStats(teams) {
  const stats = {};
  for (const team of teams) {
    stats[team.id] = { id: team.id, name: team.name, j: 0, v: 0, d: 0, l: 0, gf: 0, ga: 0 };
  }
  return stats;
}

function finalizeStandings(stats) {
  // Critérios oficiais de desempate do Brasileirão (CBF): 1) pontos; 2) vitórias;
  // 3) saldo de gols; 4) gols pró; 5) confronto direto (só entre 2 times);
  // 6) menos cartões vermelhos; 7) menos cartões amarelos; 8) sorteio.
  // Os critérios 5-7 exigem dados (confrontos diretos, cartões) que não temos aqui,
  // então o desempate final cai no nome do clube.
  return Object.values(stats)
    .map((s) => ({ ...s, pts: s.v * 3 + s.d, gd: s.gf - s.ga }))
    .sort(
      (a, b) =>
        b.pts - a.pts ||
        b.v - a.v ||
        b.gd - a.gd ||
        b.gf - a.gf ||
        a.name.localeCompare(b.name)
    );
}

function accumulate(stats, home, away, homeGoals, awayGoals) {
  home.j += 1;
  away.j += 1;
  home.gf += homeGoals;
  home.ga += awayGoals;
  away.gf += awayGoals;
  away.ga += homeGoals;
  if (homeGoals > awayGoals) {
    home.v += 1;
    away.l += 1;
  } else if (homeGoals < awayGoals) {
    away.v += 1;
    home.l += 1;
  } else {
    home.d += 1;
    away.d += 1;
  }
}

// Tabela real/oficial: só considera jogos já disputados, com o placar real.
// Não é afetada por nenhum palpite do usuário.
export function computeRealStandings(season) {
  const stats = emptyStats(season.teams);
  for (const match of season.matches) {
    if (!match.finished) continue;
    accumulate(stats, stats[match.home], stats[match.away], match.homeGoals, match.awayGoals);
  }
  return finalizeStandings(stats);
}

// Tabela "minha simulação": usa o palpite do usuário sempre que ele existir
// (mesmo em jogos já finalizados, para comparar "e se meu palpite tivesse sido o resultado?"),
// caindo para o placar real quando não há palpite salvo.
export function computeSimulatedStandings(season, predictions) {
  const stats = emptyStats(season.teams);
  for (const match of season.matches) {
    const guess = predictionScore(predictions[matchKey(match)]);
    let homeGoals;
    let awayGoals;
    if (guess) {
      homeGoals = guess.homeGoals;
      awayGoals = guess.awayGoals;
    } else if (match.finished) {
      homeGoals = match.homeGoals;
      awayGoals = match.awayGoals;
    } else {
      continue;
    }
    accumulate(stats, stats[match.home], stats[match.away], homeGoals, awayGoals);
  }
  return finalizeStandings(stats);
}
