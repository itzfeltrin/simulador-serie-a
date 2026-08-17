// Busca os dados reais e completos do Brasileirão Série A 2026 na BSD Sports API
// (https://sports.bzzoiro.com/docs/guides/league-page/), que cobre as 38 rodadas
// inteiras (passadas e futuras) com placar, data e status de cada partida.
//
// Requer BZZOIRO_API_TOKEN no ambiente (ver .env). Roda em build-time: gera
// src/data/season.json, consumido estaticamente pelo front-end (sem back-end
// em runtime).
import { writeFileSync } from 'node:fs';

const token = process.env.BZZOIRO_API_TOKEN;
if (!token) {
  console.error('Defina BZZOIRO_API_TOKEN no .env antes de rodar este script.');
  process.exit(1);
}

const BASE_URL = 'https://sports.bzzoiro.com/api/v2';

async function api(path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Token ${token}` },
  });
  if (!res.ok) {
    throw new Error(`API ${path} -> HTTP ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function apiAllPages(path) {
  let url = `${BASE_URL}${path}`;
  const all = [];
  while (url) {
    const res = await fetch(url, { headers: { Authorization: `Token ${token}` } });
    if (!res.ok) throw new Error(`API ${url} -> HTTP ${res.status}: ${await res.text()}`);
    const data = await res.json();
    all.push(...data.results);
    url = data.next;
  }
  return all;
}

function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const leagues = await api('/leagues/?country=Brazil');
const league = leagues.results.find(
  (l) => /serie a\b/i.test(l.name) && !/serie a1/i.test(l.name)
);
if (!league) throw new Error('Liga "Brasileirão Série A" não encontrada em /leagues/?country=Brazil');
const seasonId = league.current_season.id;

console.log(`Liga: ${league.name} (id ${league.id}), temporada ${league.current_season.name} (id ${seasonId})`);

const events = await apiAllPages(`/events/?league_id=${league.id}&season_id=${seasonId}&limit=200`);
const standingsData = await api(`/leagues/${league.id}/standings/?season_id=${seasonId}`);
const zones = (standingsData.zones || []).map((z) => ({
  key: z.key,
  label: z.label,
  type: z.type,
  from: z.from,
  to: z.to,
}));

const teamNameById = new Map();
for (const e of events) {
  teamNameById.set(e.home_team_id, e.home_team);
  teamNameById.set(e.away_team_id, e.away_team);
}
const teams = [...teamNameById.values()].map((name) => ({
  id: slugify(name),
  name,
}));

const matches = events
  .map((e) => ({
    round: e.round_number,
    home: slugify(e.home_team),
    away: slugify(e.away_team),
    homeGoals: e.home_score,
    awayGoals: e.away_score,
    finished: e.status === 'finished',
    status: e.status,
    dateTime: e.event_date,
  }))
  .sort((a, b) => a.round - b.round || new Date(a.dateTime) - new Date(b.dateTime));

const totalRounds = Math.max(...matches.map((m) => m.round));
// "rodada atual" = primeira rodada sem nenhuma partida finalizada ainda.
let currentRound = totalRounds;
for (let round = 1; round <= totalRounds; round++) {
  const roundMatches = matches.filter((m) => m.round === round);
  if (roundMatches.length > 0 && roundMatches.every((m) => !m.finished)) {
    currentRound = round;
    break;
  }
}

writeFileSync(
  new URL('../data/season.json', import.meta.url),
  JSON.stringify(
    {
      teams,
      currentRound,
      totalRounds,
      matches,
      zones,
      source: {
        provider: 'bzzoiro',
        url: 'https://sports.bzzoiro.com/api/v2/',
        league: league.name,
        season: league.current_season.name,
      },
    },
    null,
    2
  )
);

const finishedCount = matches.filter((m) => m.finished).length;
console.log(
  `OK: ${teams.length} times, ${matches.length} jogos (${finishedCount} finalizados), rodada atual ${currentRound}/${totalRounds}.`
);
