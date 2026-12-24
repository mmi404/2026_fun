# Progress

**Now:** Parts 1 to 3 built, awaiting review. **Next:** review, then Part 4 (server).

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | label page at /bomb/, seeded brand names, burning border (`?burn=0.3`) |
| 2 | built, awaiting review | | pure rules in `src/rules/engine.ts`, 30-hand cap, 10 s down to 6 s |
| 3 | built, awaiting review | | 61 questions per language in `docs/questions.md`; answers only in `src/server/` |
| 4 | not started | | |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).
- 2026-12-24 (Part 1): mascot is a proud, worried tiger. The brand name is set on two lines, repeated below in the other language, as bilingual labels do. No colours or fonts changed. "Condensed" is done by squeezing long lines (SVG `textLength`): the installed Anek Bangla files have no width axis.
- 2026-12-24 (Part 2): chain cap 30 hands; 0.2 s less per hand, floor 6 s; 1.5 s network allowance; unlit links expire after 24 h; you cannot light the link you just passed.
- 2026-12-24 (Part 3): shown rule is "Answer like a sensible person. Not like you." / "সমঝদারের মতো উত্তর দাও, নিজের মতো না।".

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

Not yet checked: a real phone, native read of the Bangla, sound (none yet).
