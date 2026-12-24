# Progress

**Now:** Part 2, verdict engine. **Next:** Part 3, the trial.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | see git log "trial: part 1" | build, 7 unit, 10 browser tests pass; first load EN 212 KB, BN 248 KB |
| 2 | not started | | |
| 3 | not started | | |
| 4 | not started | | |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).

## Problems and lessons
Part 1
- The sketch is `src/scene.ts` (hand-placed shapes) plus `src/pastel.ts` (seeded wobble, hatching). Groups for Part 3: `construction`, `backdrop`, `judge` (`judge-robe/wig/face/bands`), `bench`, `judge-pointing`, `judge-gavel-arm`, `gavel` (origin 310,134 in view-box units), `accused`, `witness-box`. Animate these, not their scale wrappers.
- The SVG filters live in `index.html`; the share card (Part 4) must carry them with it.
- Fredericka the Great is 200 KB as shipped: trimmed to printable ASCII (`node scripts/subset-fonts.mjs`). The EN page draws the Bangla switch word from a 3 KB subset.
- BN page loads no Atma Latin file (budget); spaces and Latin letters in Atma text come from Reenie Beanie. About 50 KB of headroom in BN, so Part 2 text and sound code must be watched.
- One thick round-capped stroke looks like a digital brush; chalk tone needs bundles of thin strands.
- `vite preview` refuses a second copy in the same project: stop yours before `npm run e2e`.
- Not yet checked: real phone speed with the SVG filters (matters once strokes animate), and a native read of the Bangla lines.
- Review of Part 1: accepted. To do in Part 6: add the OFL licence text beside the trimmed fonts in `fonts/`, and test filter speed on a real phone.
