# Progress

**Now:** Part 3, the trial. **Next:** Part 4, verdict card.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | see git log "trial: part 1" | build, 7 unit, 10 browser tests pass; first load EN 212 KB, BN 248 KB |
| 2 | done | see git log "trial: part 2" | 88 verdicts per language in `docs/verdicts.md`; 381 unit tests; about 25.5 KB gzipped |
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

Part 2
- Use `judge(crime, lang)` and `render(id, crime, lang)` from `src/verdict/index.ts`; check `kind` first, since `serious` has only `message`.
- Links carry ids such as `gym-2`, the id's position in `bank.ts`. After the first release, append only; never reorder or delete. The choice for a given crime changes if a pool changes, so links must carry the id.
- Matching rules are in `match.ts`: Latin keywords are whole words plus s/d/es/ed/ing, Bangla keywords are word starts. A short Bangla stem needs `=` (রিল would hit রিলেশন, বস would hit বসে).
- Serious-text detection is a keyword list and errs towards caution; it cannot catch every phrasing. No phone numbers are quoted.
- NFC splits য়, ড়, ঢ় into two code points, so normalise both sides before comparing Bangla.
- After editing the bank run `node scripts/verdicts-doc.mjs`.
- Part 3 must watch the BN budget (about 50 KB headroom): this module takes 24.9 KB of it, and the 25 KB ceiling for Part 2 is used up.
- A random pick within a topic put specific jokes on the wrong people. Now a verdict that states a fact has a `hint` and needs it; the rest are general and must suit any confession in the topic. Keep at least three general ones per topic.
- Harm detection is in `harm.ts` (who hits whom, in English, Bangla and Banglish), with fixed phrases in `keywords.ts`. Bangla মার- is mostly idiom, so the word before it is checked (মশা, আড্ডা, ফাঁকি). Add both a serious and a joking test for any change.
- Review of Part 2: two rounds. Fresh confessions, unseen by the builder, found gaps both times; always test harm detection with new phrases. Word lists will still miss some, so the confession screen (Part 3) must carry a quiet line for people with something heavier.
- Owner still to check the Bangla in `docs/verdicts.md`.
