# Progress

**Now:** all six parts reviewed. Online as its own website since 2026-12-25 (`docs/DEPLOY.md`).

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | label page at /bomb/, seeded brand names, burning border (`?burn=0.3`) |
| 2 | built, awaiting review | | pure rules in `src/rules/engine.ts`, 30-hand cap, 10 s down to 6 s |
| 3 | built, awaiting review | | 61 questions per language in `docs/questions.md`; answers only in `src/server/` |
| 4 | done | | one Durable Object per bomb (`server.ts`, `src/server/`); four POST routes; flip rule in `src/rules/flip.ts` |
| 5 | done | | the turn, pass screen, explosion, sound, practice cracker; `e2e/turn.spec.ts` runs against the real handler code |
| 6 | code done, not deployed | | share picture, preview, home object, counters, brake; `e2e/launch.spec.ts` runs on the real Worker |

## Decisions
- 2026-12-25 (owner): "Strengthen bomb sounds". Bang and fuse are worked out as samples in `src/cracker.ts` with the tools in `shared/tape.ts` (also used by Smash) and go through its compressor. In the range a phone plays, the bang's loudest half second went from about -21 to -12 dB, and it now rolls on for two seconds instead of 0.6; the fuse stays well under it. `node scripts/sound.mjs bomb [folder]` measures and writes .wav files. The first tap on an answer also unlocks sound, for a page that was refreshed mid-turn.
- 2026-12-25 (owner): simplified like Smash: "over-designed borders", many-coloured text and busy backgrounds removed. Gone: printed border and its words, registration number, name repeated in the other script, "One piece, very loud", ribbon, rays, flowers, halftone, paper flecks. The border is now a plain fuse shown only while a question is up. The brand name is on the front page, the bang and the picture only. Older notes below about those parts are history.
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).
- 2026-12-24 (Part 1): mascot is a proud, worried tiger. The brand name is set on two lines, repeated below in the other language, as bilingual labels do. No colours or fonts changed. "Condensed" is done by squeezing long lines (SVG `textLength`): the installed Anek Bangla files have no width axis.
- 2026-12-24 (Part 2): chain cap 30 hands; 0.2 s less per hand, floor 6 s; 1.5 s network allowance; unlit links expire after 24 h; you cannot light the link you just passed.
- 2026-12-24 (Part 3): shown rule is "Answer like a sensible person. Not like you." / "সমঝদারের মতো উত্তর দাও, নিজের মতো না।".

- 2026-12-24 (Part 4, lead): from the 3rd hand, about one hand in three, never twice running, the rule flips ("Now answer like YOU" / "এবার নিজের মতো উত্তর দাও"): either silly answer passes, the sensible one explodes. Decided on the server from the seed.
- 2026-12-24 (Part 4): link is `/bomb/#b=<bombId>.<turnToken>`. Opening it makes no request. 2 requests per play (new or light, then answer); `again` only for a refresh of a lit turn, a time-out, or "Did it blow up?". The next token goes only to the holder who passed.
- 2026-12-24 (Part 5, layout): the two language buttons are now one toggle, and a mute stamp takes the other corner; the countdown sits between them. "Print another label" is gone (a bomb's label comes from its id). On phones up to 640 px tall, the brand is one line away from the front of the label.
- 2026-12-24 (Part 5, look): no new colours or fonts. Paper flecks lightened (0.85 to 0.6) for legibility. The burnt border is now char with a torn ember rim and ash, not dotted paper. The flip is a crooked red stamp, black sun rays and the tiger upside down with his tongue out.
- 2026-12-24 (Part 5): when the server is away, slow or full, a practice cracker runs on one phone with its own 14 questions (`src/questions/practice.ts`, answers public). The server's answers never reach the browser.
- 2026-12-24 (Part 5): on a slow network the page shows `min(msLeft, msLeft + 1.5 s - round trip)`, so what is on screen is what the server will accept.

## Wiring into the shared Worker (lead)
- `server/index.ts`: add `import { api as bomb } from '../games/bomb/server';` and `export { BombObject } from '../games/bomb/server';`, and `bomb` to `GAMES`.
- `server/env.d.ts`: add `BOMB: DurableObjectNamespace;`
- `wrangler.jsonc`: add binding `{ "name": "BOMB", "class_name": "BombObject" }` and migration `{ "tag": "v2", "new_sqlite_classes": ["BombObject"] }` (next free tag).
- (Part 6) `src/server/http.ts` is gone: the handler and object use `server/http.ts`, and the tests go through `server/router.ts`.

- 2026-12-24 (review of Parts 4-5): every ready-made message must say it is a game; "A little present for you. It ticks." could read as a real threat in a chat.

- 2026-12-24 (Part 6, picture): 1080 x 1920 canvas in the four inks, from the page's own tiger and fonts. Drawn as soon as there is a moment (lazy `card/card.ts`), so the share sheet opens inside the tap; saved where files cannot be shared. "I survived" is on the pass and complete screens (never above "Pass it on"), "It blew up on me" only when it went off in this hand (never above "Start a new bomb"). Practice crackers get no picture. No link travels with a picture; the address is printed only when `shared/site.ts` gives one.
- 2026-12-24 (Part 6, words): taunts changed so that each says "game" / "গেম"; "You are next in our cracker game" became "Have a go at our cracker game" (it read as a warning). Page title now ends "· a game" / "· গেম". No colours, fonts or layout rules changed.
- 2026-12-24 (Part 6, counts): `lit`, `passes`, `booms`, `cards` (`src/counters.ts`; `GET /api/bomb/counts`). `cards` counts the tap on the picture button, even if the share sheet is then closed. The one beacon leaves when the page is first hidden, so anything later in that visit is not counted: treat totals as low.
- 2026-12-24 (Part 6, requests): one play is at most 3 Worker requests: `new` or `light`, then `answer` (or `again` after a time-out), then the beacon. A refresh of a lit turn or a tap on "Did it blow up?" adds one each.

## Limits of the brake on new bombs
6 new bombs a minute for each player token (`src/server/brake.ts`), then 429 `slow-down` and the page says to wait. It is memory inside one Worker instance: nothing stored, no address read. It stops a stuck button or a lazy loop only. A script that sends a new token each time passes; instances and restarts each start fresh; a refused request still counts against the 100,000 a day. A new bomb is under 500 bytes and about 2 rows written, and is deleted after a week. If abused, the next step is a Cloudflare rate-limit rule, set outside the code.

## Every word that leaves the page
All read as a game when seen cold; the first two groups are checked by `src/launch.test.ts`.
- Link messages (also copied to the clipboard with the link): "I survived the Pass the Bomb game. Your turn to play!" / "New game: catch the cracker! One silly question, a few seconds." / "I proved I am sensible in this game. Now you try." / "Have a go at our cracker game. Do not let it pop!" / "পাস দ্য বোম গেমে আমি বেঁচে গেছি। এবার তোমার পালা!" / "নতুন গেম: পটকা ধরো! একটা আজব প্রশ্ন, কয়েক সেকেন্ড সময়।" / "এই গেমে আমি বুঝদার প্রমাণিত। এবার তোমার পরীক্ষা।" / "আমাদের পটকার গেমটা খেলে দেখো। হাতে ফাটতে দিয়ো না!"
- With a picture: "The cracker got me in the Pass the Bomb game!" / "I made it through my turn in the Pass the Bomb game." / "পাস দ্য বোম গেমে পটকা আমার হাতেই ফাটল!" / "পাস দ্য বোম গেমে আমার দানটা উতরে গেলাম।" (plus the site address if set). File `pass-the-bomb-game.jpg`.
- On a picture: a top banner "PASS THE BOMB · A GAME" / "পাস দ্য বোম · একটা গেম", a foot line "A festival cracker game. Nothing really goes off." / "পটকার গেম। সত্যি সত্যি কিছু ফাটে না।", the headline, brand name, numbers, and on a bang one of the `QUIPS` (`src/strings.ts`; re-read, all plainly jokes inside the labelled picture).
- Preview and tab: `social.json`, the preview picture ("A CRACKER GAME", "পাস দ্য বোম গেম"), page title.
- The address itself contains `/bomb/`; the message beside it says game.

## Lines for the lead to add
1. Copy the preview: `cp games/bomb/launch/og-bomb.jpg public/og-bomb.jpg` (again after any run of `node scripts/bomb-art.mjs`). `social.json` already points at `/og-bomb.jpg`.
2. `games/live.json`: add `"bomb"`, for example `["trial", "bomb"]`.
3. `home/things.ts`: add `import { thing as bomb } from '../games/bomb/thing/thing';` and put `bomb` in `THINGS`.
4. `home/e2e/home.spec.ts`: `toHaveCount(1)` becomes the number of live games (2 with trial and bomb).
5. Optional, against a late beacon in `server/e2e/bomb.spec.ts` (it passes today, 3 of 3): count with `r.url().includes('/api/bomb/') && !r.url().endsWith('/tally')`.
Steps 1 to 4 were tried on a copy: public build, `scripts` tests and home e2e passed.

## Problems and lessons
Part 1
- Test-only states: `?label=N` (seed), `?burn=0..1`, `?test` (exposes `window.bombTest`), `?test&q=N` (a question on the label).
- Bowlby One has no star or other symbols: draw them as SVG or CSS, never as text (a system font appears).
- Bangla goes straight, not on an arch, so the head-line stays unbroken. Bangla glyphs overshoot a 1.3 line box.
- Stop any `vite preview` before `npm run e2e`: Vite allows one per working copy. Screenshots: `node scripts/bomb-shots.mjs <dir>`.
- The home page (`/index.html`, outside this folder) does not link to `/bomb/` yet.

Part 2
- Always store `result.bomb`, also on a refusal: that is where a time-out is noticed.
- Part 4 must pass a cryptographic `random` to the engine, take `deck` from `src/server/deck.ts`, send browsers only `view()`, and set an alarm that calls `expire()`.

Part 3
- Append questions, never rename ids. After editing run `node scripts/bomb-questions-doc.mjs`.
- One-line limit at 320 px: about 26 English or 24 Bangla characters per option; the e2e fit test is the judge.
- The question texts are in the browser bundle (loaded on demand); only answers are server-side.

Parts 4 and 5
- `BombObject` is a plain class with `fetch` and `alarm`: no `cloudflare:workers` import, so tests and `src/server/fake.ts` run the same code. Checked once in real workerd (Miniflare, installed outside the repo).
- Do not create tables or write anything before knowing the bomb exists: an unknown id must leave no storage.
- Server code must not import `shared/i18n` even for a type: the Worker's tsconfig has no DOM. Hence `questions/order.ts`.
- Anek's letters stand taller than a line-height under 1.4; the overflow test catches it.
- Wait for the slap-in animation before measuring a layout.
- `node scripts/bomb-shots.mjs <dir>` shoots every state against the in-memory API (preview on 4322 first). Kill the `vite preview` node process itself, not only its `npx` parent.

Part 6
- Never rebuild the button row when the picture arrives: it wipes "Copied" and moves the button under a finger (and broke a test). Wake that one button in place.
- An SVG drawn onto a canvas cannot see CSS variables or page fonts: write the inks into it and set all words with `fillText`.
- Bowlby One has no Bangla: canvas text in Bangla must ask for Anek 800 itself, or it comes out thin.
- `vite preview` has no API: tests and `bomb-shots.mjs` stub `sendBeacon`, or it logs 404s.

Not yet checked: saving or sharing a picture on a real phone, a real chat's preview of the link, a real phone, how the sounds actually sound, the native share sheet, a deployed Worker, a native read of the Bangla (new strings and practice questions are in `docs/questions.md` and `src/strings.ts`).
