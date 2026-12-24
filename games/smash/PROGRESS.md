# Progress

**Now:** Part 3. Parts 1 and 2 accepted as built.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | | page `/smash/`, painted panel, split lettering |
| 2 | done | | one bottle, hold or tap or keys, shards, sound, broom |
| 3 | not started | | |
| 4 | not started | | |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).

- 2026-12-24 (Parts 1-2): palette and type unchanged; shading steps in `src/art/palette.ts` are mixed from the six colours. The bumper slogan is split lettering in Baloo Da 2, not Shrikhand/Galada, because at 320 px it cannot reach 28 px. The bumper replaces the bottom flower border.

## Problems and lessons
Part 1
- `src/layout.ts` places everything; the drawing (`src/art/backdrop.ts`), the CSS variables and the physics all read it. `src/art/motifs.ts` holds the flowers and birds as `<use>` stamps.
- Lettering (`src/art/lettering.ts`): one `<text>` per word with a hard-stop gradient, so Bangla joins survive. Never split into letters. Galada and Shrikhand pad their boxes unevenly, so the drawing is cropped with canvas `measureText` ink boxes, not `getBBox`.
- No SVG filters; texture is one CSS background tile.
- Research: nothing found describes back-panel borders or lettering technique in detail, so those follow DESIGN.md and judgement. Owner or a Dhaka eye should check.

Part 2
- Pure and unit-tested: `geom.ts`, `shape.ts`, `shatter.ts` (crack mesh around the hit, then splits the biggest), `physics.ts` (fixed 1/120 s steps, a height map for the pile, everything at rest by 2.5 s), `burst.ts`. Page side: `paint.ts`, `stage.ts`, `sounds.ts`. No library.
- Shards do not collide with each other: that is why they cannot jitter. Parts 3 (TV, clock) can reuse `shatter` and `physics` with another outline and painter.
- Shards are cut on the first freeze frame (about 23 ms of work at 4x throttle), hidden by the frozen picture.
- `?manual` exposes `window.smashStage.tick(ms)`; `scripts/smash-film.mjs` uses it for filmstrips, `smash-sweep.mjs` for stills, `smash-sound.mjs` for offline sound peaks, `smash-perf.mjs` for frame costs. All but the sound one need `npx vite preview --port 4312`.
- At 4x throttle and 2x density, headless with no graphics chip and other builds running, falling frames are a median 33 ms; the script's own work is 0.8 ms a frame, so the cost is software compositing. Measure on a real phone.
- Not yet checked: sound by ear, a real phone (speed, vibration, iOS), native read of the Bangla lines.
- The home page does not link to `/smash/` yet (root files, lead's job).
