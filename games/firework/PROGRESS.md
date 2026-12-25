# Progress

**Now:** all six parts reviewed. Online as its own website since 2026-12-25 (`docs/DEPLOY.md`). Owner: run the rehearsal below before Dec 31.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | | catalogue page, plate, paper/sky, turning, both languages |
| 2 | done | | eight shells as prints and openings; 60 at 4x throttle: mean 16.7-19 ms |
| 3 | done | | 37 offsets, clock correction, world line; no server |
| 4 | done | | order slip, 12 messages, numbered by one Durable Object, unnumbered fallback |
| 5 | done | | programme of ~90 s, sparse skies, replay, river reflections; finale of 60 at 4x throttle: 16.7-21 ms mean |
| 6 | code done, not deployed | | calendar, share picture, preview, table object, spam brake, rehearsal, after Jan 1 |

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

## Part 6 (2026-12-24)
Decisions
- Reminder: "Add to calendar" makes an .ics on the phone (UTC instant, alarm 5 minutes before); "Google Calendar" beside it, smaller, sends only title, time and site address, and only when tapped. No link back unless `SITE_URL` or `shared/site.ts` has an address.
- Share picture: a sheet shows it first, so "Send" calls the share sheet inside its own tap; "Save picture" is the fallback. `src/card/compose.ts` decides the words (tested): no number without one from the book, no total without a frozen list. Loaded on demand.
- Same palette and type. New: a vermilion rehearsal strip, the boxed button for the picture, the sheet. The table object uses a kraft brown for the paper shell (art only) and a trimmed Bangla font (`fonts/table-bn.woff2`).
- No counters. Order + sky is 2 requests; a beacon per visit would make 4 over the two visits of a play, and the order book already holds the number that matters.
- Spam brake (`src/server/store.ts`): 25,000 orders a UTC day (50,000 of the shared 100,000 row writes, half; the other games write about one or two rows a play) and 400 a minute. Raised by the lead from 10,000 and 120: on New Year's Eve turning away real people is worse than what a script could do. Over it: 429, nothing written, the page says "unnumbered: it opens in your own sky" and offers the order again on a later visit. Repeats and skies are still served. One extra row a day.
- Brake limits, honestly: a script can fill a day in about an hour, and then real players are unnumbered until 00:00 UTC (6 AM Dhaka). Its orders show in totals and the drawn sample. Refused requests still use Worker and object requests; only a Cloudflare rate-limiting rule stops that. The minute count restarts with the object. Cleared storage still allows a second order.
- After the last midnight: no order button, "Watch the skies again", all 37 skies in the list.
- The handler now uses `server/http.ts`.

Rehearsal: the owner's steps (any day before Dec 31, on the live site)
1. On your phone open `https://<site>/firework/#rehearsal`. A red "Rehearsal / মহড়া" strip must show on top. Turn sound on.
2. Tap "Order this shell", pick a message, place it. A one-minute countdown starts.
3. Within that minute: "Add to calendar" (the entry should read midnight, 1 January, your time; delete it afterwards), try "Google Calendar", then "Send this plate" and send it to yourself.
4. Wait. The page should turn to sky by itself and play about 90 seconds with a thump. At the end tap "Send your sky".
5. Reload to run it again. Remove `#rehearsal`: your real plate, if any, is as it was.
It runs on the phone alone, so it does not test the server. To check that, place one real order (it stays in the book).

For the lead
- Launch: `node scripts/go-live.mjs firework` (checked on a copy: build and unit tests pass, `home` and `server` e2e pass with main's home spec).
- No new binding or migration.
- Optional, `scripts/licenses.mjs` (then run it), Noto Serif Bengali line: "A language switch and this game's object on the home page use further trimmed copies."
- Art: `node scripts/firework-art.mjs` (preview and table picture); fonts: `node scripts/firework-fonts.mjs`; pictures: `SHOTS=<dir> E2E_PORT=4332 npx playwright test -c scripts/firework-shots.config.ts shots6`.

Lessons and weak points
- A transparent grainy webp was 177 KB; painted on its own paper it is 43 KB.
- First load, raw bytes: EN 139 KB, BN 276 KB. The home page was already over 300 KB with Trial's object and reaches EN 399, BN 412 with this one.
- Not checked on a real phone: .ics from iOS Safari and Android, the share sheet with a file, sound. Bangla needs a native read.
