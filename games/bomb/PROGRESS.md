# Progress

**Now:** Part 6, card and launch files. Parts 1 to 5 reviewed and wired into the Worker.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | label page at /bomb/, seeded brand names, burning border (`?burn=0.3`) |
| 2 | built, awaiting review | | pure rules in `src/rules/engine.ts`, 30-hand cap, 10 s down to 6 s |
| 3 | built, awaiting review | | 61 questions per language in `docs/questions.md`; answers only in `src/server/` |
| 4 | done | | one Durable Object per bomb (`server.ts`, `src/server/`); four POST routes; flip rule in `src/rules/flip.ts` |
| 5 | done | | the turn, pass screen, explosion, sound, practice cracker; `e2e/turn.spec.ts` runs against the real handler code |
| 6 | not started | | |

## Decisions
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
- `src/server/http.ts` repeats the checks in `server/http.ts` so the branch builds alone; it can import them after the merge.

- 2026-12-24 (review of Parts 4-5): every ready-made message must say it is a game; "A little present for you. It ticks." could read as a real threat in a chat.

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

Not yet checked: a real phone, how the sounds actually sound, the native share sheet, a deployed Worker, a native read of the Bangla (new strings and practice questions are in `docs/questions.md` and `src/strings.ts`).
