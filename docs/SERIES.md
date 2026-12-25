# Goodbye 2026: series plan and rules

Five small year-end games in one repo. Each game has its own folder, website and design; plumbing is shared.

| # | Folder | Game | Launch | Backend | Visual world |
|---|---|---|---|---|---|
| 1 | games/trial | 2026 on Trial | Dec 26 | none | Courtroom artist's pastel sketch |
| 2 | games/smash | Smash 2026 | Dec 28 | counter | Dhaka rickshaw painting |
| 3 | games/bomb | Pass the Bomb | Dec 29 | game state | South Asian matchbox label |
| 4 | games/firework | One Global Firework | ready Dec 30, live Dec 31 4 PM Dhaka | shared sky | Hirayama firework catalogue, 1883 |
| 5 | games/funeral | Resolution Funeral | Jan 1 | flowers | Victorian mourning card |

If time runs short, drop Bomb first, then Firework.

## Working method
1. The lead session plans, reviews and records. Subagents on a cheaper model (Sonnet) write the code. One subagent per part.
2. Every part goes: re-think the part, build, test, lead review, update `PROGRESS.md`, commit, push. The next part starts only after that.
3. The subagent gets the root `CLAUDE.md`, the game's `DESIGN.md` and `PROGRESS.md`, and the one part from its `PLAN.md`. It must not start the next part.
4. The lead does not take the subagent's word for it: rerun the tests, look at phone screenshots, read the diff.
5. If a part fails review twice, the lead re-plans it as smaller parts.
6. Games are built in parallel, one subagent per game, each in its own git worktree (`/home/user/worktrees/<game>`, branch `game/<game>`) with its own `E2E_PORT`. Subagents do not commit; the lead reviews, commits on the branch and merges to `main` part by part. Subagents change only their own `games/<game>/` folder; changes to `shared/` or root files go through the lead.

## Shared technical decisions
- Vite + TypeScript, no UI framework, Canvas or SVG for the art. Hosted on Cloudflare Pages, one project per game.
- Unit tests: Vitest. Browser tests: Playwright, phone size first (360x740).
- Fonts are self-hosted from `@fontsource/*`, only the weights used. All chosen fonts are OFL. Every Bangla font was checked for its Bengali subset.
- `shared/` holds plumbing only: language, sharing, sound, seeded random. No shared look: colours, fonts and components stay inside each game.
- Each game is built as its own website (`scripts/build-site.mjs`, addresses in `games/sites.json`). The build with every game under one address (`npm run build`) is for local tests only.
- English and Bangla from the first part, not added at the end.
- No sign-up, no trackers, no AI calls. Private text stays on the device unless the player shares it.
- The only measurement is anonymous totals: one beacon per visit, numbers only, off under DNT or GPC (`docs/SERVER.md`).
- Server: one hidden Worker, `fun2026-api`, behind all five sites, SQLite Durable Objects only; each game adds `games/<name>/server.ts`. Deploy steps in `docs/DEPLOY.md`.
- Home page (local build only since 2026-12-25): a table on 31 December; each live game is an object from its own world (`games/<name>/thing/`, one line in `home/things.ts`). No cards grid, no "coming soon".
- `games/sites.json` sets the public addresses. Files under `/assets/` are cached for a year; HTML is always re-checked; the policy allows only our own origin.
- First load under 300 KB excluding sound; works with reduced motion and with sound muted.

## Free hosting limits (Cloudflare docs source, checked 2026-12-24)
- Static files: free and unlimited.
- Durable Objects (SQLite only): 100,000 requests and 100,000 rows written a day.
- Worker requests: 100,000 a day, 10 ms CPU each. Resets 00:00 UTC (6 AM Dhaka).
- Treat this as one budget shared by all the games. Aim for at most 2 Worker requests per play, and never poll.
- Outgoing WebSocket messages are free; use the hibernation API.
- Every game must still be playable when the Worker returns an error.

## Is it generic? Check before every visual commit
Reject: centred card on a gradient, purple/blue glow, glass panels, Inter/Poppins, emoji as artwork, rounded-pill buttons everywhere, stock icon sets.
Require: someone could name the visual reference from one screenshot, and no two games could be confused.

## Git
- Work lands on `main`, one commit per finished part: `trial: part 2, verdict engine`. Plumbing uses `shared:`, documents use `docs:`.
- Never commit a part with failing tests.

## Text contrast
Measured 2026-12-24. Below 4.5:1, so large lettering only (24 px and up): Trial oxblood on buff (4.2) and blue on buff (4.46); Smash yellow on red (3.7); Bomb red on yellow (3.9). Small text uses the dark ink of each palette.

## Known gaps
- Reference pages could not be opened from the build container; designs rest on search summaries. The hex colours are design choices, not samples from originals.
- Bangla jokes need a native read by the owner.
- Similar site found: JURYBAM (French, 2-10 friends playing together, has a "trial of 2026" mode). Ours differs: works alone in under a minute, then spreads one link at a time.
