# Progress

**Now:** Part 5, sue a friend. **Next:** Part 6, launch.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | done | see git log "trial: part 1" | build, 7 unit, 10 browser tests pass; first load EN 212 KB, BN 248 KB |
| 2 | done | see git log "trial: part 2" | 88 verdicts per language in `docs/verdicts.md`; 381 unit tests; about 25.5 KB gzipped |
| 3 | done | see git log "trial: part 3" | full hearing in both languages; 38 browser tests; first load EN 246 KB, BN 282 KB |
| 4 | done | see git log "trial: part 4" | 1080x1920 card, native share and save; 46 browser tests; card code and 224 KB drawing load only after a confession |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).
- 2026-12-24 (Part 4): on the card the confession is in dusty blue (the accused's colour), the little accused sits in the bottom strip that story apps cover, and on phones too short for the three notes the verdict screen scrolls instead of shrinking the judge further. No palette or fonts changed.
- 2026-12-24 (Part 3): at the hearing and verdict the artist moves closer (the foot of the bench is off the board) so the judge stays large above the words. No colours or fonts changed.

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

Part 3
- The court is a stack of same-sized SVG layers (`judgeScene()` in `scene.ts`). Move whole layers only: animating a group inside a filtered SVG repaints the pastel filter every frame. Chromium at 4x CPU throttle, 360x740: opening and gavel about 59-60 fps (headless, no real phone yet).
- The opening traces unfiltered "draft" copies of the first pencil pass (`class="m"` paths from `pastel.ts`), then fades the pastel layers in and removes the drafts.
- `flow.ts` holds screen changes and timings, `main.ts` the page, `sounds.ts` the three noises, `shared/sound.ts` only context and mute.
- Part 4 and 5 put their margin notes in `.share-slot`. `confession` in `main.ts` holds the crime and verdict id. Check 320x568 again after adding them: the longest verdict there leaves the judge under 90 px.
- The share card cannot screenshot the layered court; it has to draw the layers again (with the two filters) into its own SVG.
- Full-sized moving layers and the scaled GUILTY widen the page unless `.court` and `.ruling` clip sideways.
- Stop any `vite preview` before `npm run e2e`; a stray one blocks it.
- Emoji typed by the player use the phone's emoji font (an emoji webfont would break the budget).
- BN budget headroom is now about 18 KB for Part 4 and 5.
- Not yet checked: sound by ear, a real phone (keyboard on iOS, speed), native read of the new Bangla strings in `strings.ts`.
- Review of Part 3: accepted. The lead tuned hints so the three built-in examples reach gym-1, sleep-3 and phone-4. Still untested: a real phone, the iOS keyboard, and the sounds by ear.

Part 4
- Card code is lazy: `src/card/layout.ts` (pure, no imports, the e2e test transpiles it alone) and `src/card/card.ts` (canvas). Fetched when a hearing starts, drawn when the verdict shows, so `share()` is called with no await after the tap.
- The judge and paper are `art/card-art.webp` (224 KB). Regenerate after changing `scene.ts`, the filters in `index.html` or the court styles: `node scripts/card-art.mjs`.
- The address on the card is `location.host` plus `/trial`; set `SITE_ADDRESS` in `shared/site.ts` to override.
- GUILTY must stay low enough to leave the struck gavel visible; that leaves about 470 px for the words, so a 140-character confession prints small (50-56 px).
- Fixed on the way: with reduced motion the courtroom whispers stayed visible behind GUILTY.
- Not yet checked: a real iPhone and Android share sheet, in-app browsers (Facebook, Messenger: downloads may be blocked there), emoji look on real phones.
- Review of Part 4: accepted. Part 6 must set `SITE_ADDRESS` in `shared/site.ts` once the live address is known, and test sharing on a real iPhone and Android phone, including inside Messenger and Facebook.
