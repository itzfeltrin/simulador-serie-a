# Simulador Brasileirão Série A

App Next.js full-stack pra simular os jogos que faltam do Brasileirão Série A: cada usuário cria conta, faz seus próprios palpites por rodada e acompanha o impacto na classificação (tabela real vs. "minha simulação").

## Stack

- **Next.js** (App Router)
- **SQLite via [Turso](https://turso.tech)** (`@libsql/client`) — em dev local, cai automaticamente pra um arquivo `local.db` sem precisar de conta nenhuma
- Auth própria e simples: senha com `crypto.scrypt` (nativo do Node), sessão em cookie `httpOnly` guardada numa tabela `sessions`
- Dados da temporada (times, jogos, placares) vêm da [BSD Sports API](https://sports.bzzoiro.com/docs/guides/league-page/), buscados em build-time pelo script `scripts/generate-data.mjs`

## Rodando localmente

```bash
npm install
cp .env.example .env   # se existir; senão crie um .env com BZZOIRO_API_TOKEN=...
npm run fetch-data      # gera data/season.json com os dados reais da temporada
npm run dev
```

Sem `TURSO_DATABASE_URL`/`TURSO_AUTH_TOKEN` no `.env`, o app usa um arquivo `local.db` na raiz do projeto (SQLite local, criado automaticamente na primeira requisição).

## Deploy (Vercel + Turso)

1. Crie um banco no Turso:
   ```bash
   turso db create serie-a-simulador
   turso db show serie-a-simulador --url      # -> TURSO_DATABASE_URL
   turso db tokens create serie-a-simulador   # -> TURSO_AUTH_TOKEN
   ```
2. No painel da Vercel, importe o repositório e configure as variáveis de ambiente:
   - `BZZOIRO_API_TOKEN`
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
3. Deploy. As tabelas (`users`, `sessions`, `predictions`) são criadas automaticamente na primeira requisição (`lib/db.js`).
4. Pra atualizar os resultados/rodadas, rode `npm run fetch-data` localmente e commite o `data/season.json` gerado (ou rode o script num cron/CI, se preferir automatizar).

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` / `npm run start` — build e start de produção
- `npm run fetch-data` — atualiza `data/season.json` com os dados reais mais recentes
- `npm run lint` — oxlint
