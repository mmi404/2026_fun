# Progress

**Now:** Parts 1 to 3 built, awaiting lead review. **Next:** Part 4, after review.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | catalogue page, plate, paper/sky, turning, both languages |
| 2 | built, awaiting review | | eight shells as prints and openings; 60 at 4x throttle: mean 16.7-19 ms |
| 3 | built, awaiting review | | 37 offsets, clock correction, world line; no server |
| 4 | not started | | |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).

- 2026-12-24 (Parts 1-3): the deep indigo is also the text and key-line ink on paper (no new colour).
- Night is chosen by the local clock (18:00-06:00), with a "By night / By day" switch. Day prints always show all inks (it is a catalogue); the night sky follows the colour rule, so before the event it is orange only, and a small line under it says so.
- Inks join by share of midnight's journey: vermilion after 0.08 (the 4th zone), green after 0.3, gold after 0.6.
- `?now=` and `?sky=N` (crowd test) work in dev and on localhost only; one build serves both e2e and live.
- Clock correction uses the Date header of a HEAD request to the page itself (no server code); differences under 3 s are ignored.

## Problems and lessons
- Layout: `src/plate.ts` (paper picture), `src/shells/designs.ts` (the eight drawings, flat polygons in shell units), `src/sky.ts` + `sprites.ts` + `timeline.ts` (night), `src/midnight/` (pure engine), `src/worldline.ts`.
- 60 shells first ran at 74-83 ms a frame (software canvas, 4x throttle). Drawing an open shell as one print instead of three layers, and using 1 canvas pixel per CSS pixel for crowds (`crowdDpr`), brought it to 60 fps. Part 5 must keep both.
- A faked page clock (`page.clock`) gets "corrected" by the real server time: tests use `?now=`.
- Canvas cannot use `multiply` on the night sky; prints sit flat on top there.
- First load: EN 75 KB, BN 212 KB. Noto Serif Bengali 500 and 700 are untrimmed (138 KB); trim only if needed. Ship the OFL text beside `fonts/switch-bn.woff2` in Part 6.
- Phone strings in the world line must stay one line at 320 px; `e2e/midnight.spec.ts` checks all 37 zones.
- Review helpers: `scripts/firework-shots.mjs` (needs a preview on 4332) and `firework-sheet.mjs`.
- Not yet checked: a real phone (speed with a GPU, swipe), sound by ear, native read of the Bangla (strings and city names), Bangla font licence text.
- The home page does not link to `/firework/` yet (root `index.html` belongs to the lead).
- Design rests on search summaries: the reference sites are blocked from the build container.
