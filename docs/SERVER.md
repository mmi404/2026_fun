# The server

One hidden Cloudflare Worker, `fun2026-api` (`wrangler.api.jsonc`), behind five Pages sites. Each site passes on only its own `/api/<game>/*` (`scripts/build-site.mjs`); everything else is a static file and runs no code. `wrangler.jsonc` is the local test version with every game on one address. Deploying: `docs/DEPLOY.md`.

| Piece | What it does |
|---|---|
| `server/index.ts` | entry point, the list of games with an API, the Durable Object classes |
| `server/router.ts` | `/api/<game>/<path>` to that game's handler |
| `server/http.ts` | `json` (no-store, server time in `now`), `ApiError`, `allow`, `sameOrigin`, `readBody` (2 KB) |
| `server/tally.ts`, `counters.ts` | `Tally`: whitelisted counters, one object per game, one row |
| `shared/tally.ts` | the page's side: one `sendBeacon` per visit, silent under DNT or GPC |

Rules: no cookies; no IP address read, stored or logged; no player text into `Tally`; at most 2 requests per play; never poll; every game plays on when the API fails. There is no rate limit, so treat the counts as indications: anyone can post to them.

Free plan: 100,000 Worker requests and 100,000 Durable Object requests a day, 10 ms CPU each, 100,000 rows written a day, all reset 00:00 UTC. A counter request writes one row.

## Add a game's API
1. `games/<game>/server.ts` exports `api: GameApi` (`game`, `handle`). Call `allow` first; call `sameOrigin` before any write. See `games/trial/server.ts`.
2. Add it to `GAMES` in `server/index.ts`.
3. For counters only, use `tally()` with your own `TallyRules`: nothing else to configure. On the page, `createTally<Name>('<game>')`.

## Add a Durable Object
1. Write the class (`extends DurableObject<Env>`) and export it from `server/index.ts`.
2. `wrangler.jsonc` and `wrangler.api.jsonc`, the same in both: add a binding, and **append** a migration `{ "tag": "v2", "new_sqlite_classes": ["MyClass"] }`. SQLite only on the free plan. Never edit an old migration.
3. Add the binding to `server/env.d.ts`. The handler reaches it through `context.env`.
4. Keep the logic in a plain module taking `state.storage.sql`, so it can be tested (`server/fake.ts`).

A rollback cannot cross a new migration, so ship migrations on their own where possible.

## Run and test
- `npm run dev:server`: builds, then serves site and Worker on this computer (no account needed).
- `npm test`: handlers against SQLite in Node. The official Workers test pool needs Vitest 4 and this project uses 5, so the real runtime is covered by `server/e2e/` under `wrangler dev` instead (`npm run build && npm run e2e`).
- A new page gets chat preview tags from `games/<game>/social.json`, and its place on the home table from `games/<game>/thing/` plus one line in `home/things.ts`.
- A new font: add it to `scripts/licenses.mjs` and run it.
