# Progress

**Now:** all six parts reviewed. Online as its own website since 2026-12-25 (`docs/DEPLOY.md`).

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | | page `/smash/`, painted panel, split lettering |
| 2 | done | | one bottle, hold or tap or keys, shards, sound, broom |
| 3 | code done, not deployed | | TV and alarm clock, three medallions to choose between |
| 4 | code done, not deployed | | words on the object, five categories, safety filter |
| 5 | code done, not deployed | | world counter on the bumper plate, visit combo and rewards |
| 6 | code done, not deployed | | share picture, slow replay, preview picture, home table plate (code side; no deploy) |

## Decisions
- 2026-12-25 (owner): "need the sound much more to be able to feel the break, also maybe use some objects like any hammer or any stamp". Sound rebuilt in `src/crash.ts` (plain sample arithmetic, unit-tested; 25 ms each to make here, made while idle), played through a compressor in `src/sounds.ts`. In the range a phone plays, the first 50 ms went from about -20 dB to -5 dB; `node scripts/smash-sound.mjs [folder]` measures it and writes .wav files. Tools are in `src/tools.ts`; new state `swinging` between `charging` and `impact`.
- Sound is now also unlocked when the finger lifts: a touch going down does not count on phones, so the first smash could be silent. An iPhone's silent switch still silences the game.
- 2026-12-25 (owner's first try on a phone): "the over congested bg is making it hard to feel what I am breaking, focus on the bottle and the text", then "the texts are too colorful also, better to keep solid colors", then "remove the over designed borders also". So: no peacocks, rays, pond, TV river scene, flower strip, tin edge, rivets, scallops or double-lined buttons; `src/art/motifs.ts` is gone; a wider bottle (half width 80, was 55) with one 144 x 126 label; a taller clock sign; every lettering is one solid colour (red and flat on pale labels, yellow or cream with an ink edge on red). Later notes about two-tone lettering, the pond, garlands and borders are history.
- Found on the way: two pieces of the TV case were twisted polygons, whose centre lay outside them; fixed, with `src/objects/tv.test.ts`.
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).

- 2026-12-24 (Parts 1-2): palette and type unchanged; shading steps in `src/art/palette.ts` are mixed from the six colours. The bumper slogan is split lettering in Baloo Da 2, not Shrikhand/Galada, because at 320 px it cannot reach 28 px. The bumper replaces the bottom flower border.

## Problems and lessons
Part 1
- `src/layout.ts` places everything; the drawing (`src/art/backdrop.ts`), the CSS variables and the physics all read it. `src/art/motifs.ts` holds the flowers and birds as `<use>` stamps.
- Lettering (`src/art/lettering.ts`): one `<text>` per word, so Bangla joins survive. Never split into letters. Galada and Shrikhand pad their boxes unevenly, so the drawing is cropped with canvas `measureText` ink boxes, not `getBBox`.
- No SVG filters; texture is one CSS background tile.
- Research: nothing found describes back-panel borders or lettering technique in detail, so those follow DESIGN.md and judgement. Owner or a Dhaka eye should check.

Part 2
- Pure and unit-tested: `geom.ts`, `shape.ts`, `shatter.ts` (crack mesh around the hit, then splits the biggest), `physics.ts` (fixed 1/120 s steps, a height map for the pile, everything at rest by 2.5 s), `burst.ts`. Page side: `paint.ts`, `stage.ts`, `sounds.ts`. No library.
- Shards do not collide with each other: that is why they cannot jitter. Parts 3 (TV, clock) can reuse `shatter` and `physics` with another outline and painter.
- Shards are cut on the first freeze frame (about 23 ms of work at 4x throttle), hidden by the frozen picture.
- `?manual` exposes `window.smashStage.tick(ms)`; `scripts/smash-shots.mjs` uses it for filmstrips, `smash-sweep.mjs` for stills, `smash-sound.mjs` for offline sound peaks, `smash-perf.mjs` for frame costs. All but the sound one need `npx vite preview --port 4312`.
- At 4x throttle and 2x density, headless with no graphics chip and other builds running, falling frames are a median 33 ms; the script's own work is 0.8 ms a frame, so the cost is software compositing. Measure on a real phone.
- Not yet checked: sound by ear, a real phone (speed, vibration, iOS), native read of the Bangla lines.
- The home page does not link to `/smash/` yet (see "For the lead").

Parts 3 to 6
- One object is one file in `src/objects/` (outline, painting, how it splits, its dying moment, sound). `shatter` and `physics` did not change shape.
- The TV's dying dot must be drawn over the words, or the lettering hides it.
- The fontsource subset files carry no `unicode-range`: naming `Shrikhand, Galada` in `document.fonts.load` fetches the Bangla face for Latin text (46 KB). Ask for it only when there is Bangla to draw.
- A sound test that counts voices must count at the blow; landing clinks are random and two objects tie.
- The game's thirty shards are confetti at preview size. The still pictures (`node scripts/smash-art.mjs`) cut the real painted bottle into eight big pieces instead.
- `vite preview` will not run twice for one project: stop the screenshot preview before the e2e.
- The e2e drives the manual stage clock (38 tests, about 21 s with 3 workers); one real-time frame check stays.
- First load EN 118 KB, BN 164 KB. Script work 0.14 to 0.2 ms a frame over twenty smashes. At 4x CPU throttle, headless with no graphics chip, falling frames are a median 17 to 33 ms (run to run).
- At most 2 requests a visit: one `GET /api/smash/counts`, one tally beacon (none under Do Not Track or Global Privacy Control). At most 200 smashes counted.

## Decisions, parts 3 to 6
- Colours and faces unchanged. Layout: the title is shorter (108 to 172 px) and the bumper lower (70 or 88 px) to make room; the ledge is a yellow painted strip with the hint lettered on it; under it a pond holds the three medallions (marigold collar marks the chosen one).
- A name board under the title opens the sign painter's sheet. The buttons after a smash sit in the sun disc.
- The bumper slogan gives way to the counter plate once there is a true number to show. Small totals say "You are the Nth"; with no server, only the player's own count. Nothing is invented.
- The bottle's label grows when there are words. Numerals 5, 6 and 7 leave the clock when its name plate is there.
- Words: 24 graphemes, broken only between words. They never leave the phone except inside a picture the player saves or shares.
- Filter (`src/safety.ts`): self-harm gets a kind message; violence, sex, abuse and any religious or other group get "something else"; a bare name, or a blow at a listed name, is turned to "their excuses".

- (review) The filter painted "cut my wrists" and "বিষ খাব". `src/care.ts` now holds Funeral's tested distress list plus short noun phrases, and a second gate: a heavy word with nothing everyday beside it is asked about ("Is this one a joke?") before it is painted. Never replace the question with a longer list.

## For the lead
In `server/index.ts`, on current `main`:

    import { api as smash } from '../games/smash/server';
    const GAMES = [trial, bomb, firework, funeral, smash];

Then `node scripts/go-live.mjs smash`. No change to `wrangler.jsonc`: no new Durable Object. Tried on a copy of `main` outside the worktree: build and 1164 unit tests passed; a smash was counted through the local Worker; the plate showed on the home table.

## Not checked
- Sound by ear, a real phone (speed, share sheet, vibration, iOS), a native read of the Bangla.
- The filter is word lists: it will miss things, and its list of names is short. The self-harm message names no helpline.
- Emoji in the words use the phone's own emoji face.
