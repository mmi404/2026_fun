# Progress

**Now:** Part 6, card and launch files. Parts 1 to 5 reviewed and wired into the Worker.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | | catalogue page, plate, paper/sky, turning, both languages |
| 2 | done | | eight shells as prints and openings; 60 at 4x throttle: mean 16.7-19 ms |
| 3 | done | | 37 offsets, clock correction, world line; no server |
| 4 | done | | order slip, 12 messages, numbered by one Durable Object, unnumbered fallback |
| 5 | done | | programme of ~90 s, sparse skies, replay, river reflections; finale of 60 at 4x throttle: 16.7-21 ms mean |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).

- 2026-12-24 (Parts 1-3): the deep indigo is also the text and key-line ink on paper (no new colour).
- Night is chosen by the local clock (18:00-06:00), with a "By night / By day" switch. Day prints always show all inks (it is a catalogue); the night sky follows the colour rule, so before the event it is orange only, and a small line under it says so.
- Inks join by share of midnight's journey: vermilion after 0.08 (the 4th zone), green after 0.3, gold after 0.6.
- `?now=` and `?sky=N` (crowd test) work in dev and on localhost only; one build serves both e2e and live.
- Clock correction uses the Date header of a HEAD request to the page itself (no server code); differences under 3 s are ignored.

- 2026-12-24 (Part 4): on screens 620 px high or less the page scrolls 52 px and the credit sits under the fold, so the picture keeps its room beside the new order button. Tests now allow that scroll and check the credit can be reached.
- A device that ordered opens on "Your plate"; its caption is the message, the number is a stamped box. The catalogue is one tap away.
- Server rules (`src/server/`): zone = offset in minutes; an order under 120 s from midnight joins the next open one; a zone's list freezes at the same instant and is stored (one row). Two rows per order (two WITHOUT ROWID tables, no index), none for a repeat or refusal.
- Sky requests are spread over T−115 s to T−10 s; one retry after 0.5-4 s; frozen lists are kept on the phone, so replays cost nothing. Frozen replies carry no `now` (they are cached).
- 2026-12-24 (Part 5), additions to the look, same palette: a flat far bank with low hills behind the mortar, broken water strokes and faint squashed reflections; caption as the catalogue prints it, "No. 12 · Dhaka" over the message in italic (Bangla upright).
- Programme (`src/show/programme.ts`): opening, your own alone at 22 s, build, finale; up to 8 shells go one by one and then once all together (the same shells, never extra ones). Never more than 3 openings in a second.
- The show runs on its own clock, which stops while the tab is hidden, so a sleeping tab skips nothing. Only a page open before midnight turns by itself; later visitors get a button.

## Wiring (for the lead)
- `server/index.ts`: `import { api as firework, FireworkSky } from '../games/firework/server';`, `export { FireworkSky };`, add `firework` to `GAMES`.
- `server/env.d.ts`, inside `Env`: `SKY: DurableObjectNamespace;`
- `wrangler.jsonc`: binding `{ "name": "SKY", "class_name": "FireworkSky" }`; append migration `{ "tag": "v2", "new_sqlite_classes": ["FireworkSky"] }` (use the next free tag).
- `games/firework/server.ts` imports nothing from `server/`; it could later use `server/http.ts` instead of its own checks.

## Problems and lessons
- Layout: `src/plate.ts` (paper picture), `src/shells/designs.ts` (the eight drawings, flat polygons in shell units), `src/sky.ts` + `sprites.ts` + `timeline.ts` (night), `src/midnight/` (pure engine), `src/worldline.ts`.
- 60 shells first ran at 74-83 ms a frame (software canvas, 4x throttle). Drawing an open shell as one print instead of three layers, and using 1 canvas pixel per CSS pixel for crowds (`crowdDpr`), brought it to 60 fps. Part 5 must keep both.
- A faked page clock (`page.clock`) gets "corrected" by the real server time: tests use `?now=`.
- Canvas cannot use `multiply` on the night sky; prints sit flat on top there.
- First load: EN 83 KB, BN 220 KB. Noto Serif Bengali 500 and 700 are untrimmed (138 KB); trim only if needed. Ship the OFL text beside `fonts/switch-bn.woff2` in Part 6.
- Phone strings in the world line must stay one line at 320 px; `e2e/midnight.spec.ts` checks all 37 zones.
- Review helpers: `scripts/firework-shots.mjs` (needs a preview on 4332) and `firework-sheet.mjs`.
- Not yet checked: a real phone (speed with a GPU, swipe), sound by ear, native read of the Bangla (strings and city names), Bangla font licence text.
- The home page does not link to `/firework/` yet (root `index.html` belongs to the lead).
- Design rests on search summaries: the reference sites are blocked from the build container.
- Screenshots of every state: `SHOTS=<dir> E2E_PORT=4332 npx playwright test -c scripts/firework-shots.config.ts`.
- E2E answers `/api/firework/*` with the real handler over in-memory SQLite (`e2e/server.ts`). `?watch=<zone>&skip=<s>` (test hosts only) opens a sky part way through.
- `page.clock.fastForward` fires each timer once; use it up to midnight and `runFor` across it.
- Bangla avoids case endings on place names ("ঢাকা সময় রাত ১২টায়"), since one template cannot inflect them all.
- Weak points: no rate limit (a script with fresh tokens can spend the day's 100,000 row writes, i.e. 50,000 orders, or crowd the draw); clearing storage allows a second order; the Cache API does nothing on workers.dev.
- Part 6: a rehearsal with a test midnight needs a server-side clock or a separate object, and a new `localStorage` order key afterwards.
- Not run under `wrangler dev` (no wiring here); the lead should check the object in the real runtime.
