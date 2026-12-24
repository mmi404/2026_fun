# Progress

**Now:** Parts 1 and 2 built, awaiting lead review. **Next:** Part 3, the service.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | card at `/funeral/`, relief ornament, EN and BN; 7 browser tests |
| 2 | built, awaiting review | | `src/fate/`; 91 sets per language in `docs/epitaphs.md`; 202 unit and 10 browser tests |
| 3 | not started | | |
| 4 | not started | | |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).
- 2026-12-24 (Part 1): added a broken column beside the willow, urn and hourglass (classic mourning ornament, balances the willow). The stopped alarm clock is the hidden joke; a deflated dumbbell was tried and dropped because it read as two stones. Cloth is `#34302c` so the black border stands out. No palette or fonts changed.
- 2026-12-24 (Part 2): prayer and other faith resolutions get a gentle refusal, not a funeral (no real religion). Kind replies are a plain warm-white page with no black, cloth or card.

- 2026-12-24 (review): the lead widened distress screening, and two rounds of unseen phrases still got through. So Part 3 asks before any resolution the game does not recognise as everyday ("general"): an ordinary one, or something heavier? No joke is shown until the player says ordinary.

## Problems and lessons
Part 1
- The ornament is `src/emboss.ts`: each group is drawn three times (shadow, light, face); `cuts` reverses the light for incised lines. The share card (Part 4) must carry the `soft` filter and `face` gradient, and the ids are global, so only one copy per page.
- `--w` on `.card` (1 to 0) is the border width; Part 5 sets it from the date.
- `fitCard` (`src/card.ts`) steps the lettering down (`--s`) until it fits; call it after anything changes the card.
- Fontsource per-subset files (`latin-400.css`) carry no `unicode-range`, so the last one wins and both download. Use the `400.css` files.
- First load: EN about 170 KB, BN about 163 KB.

Part 2
- `fate(text, lang, id?)` returns a card (`kind: 'fate'`) or a kind note; `screen()` decides first, so an id in a link can never get round it. Links must carry the id and the text.
- Ids are positions in `bank.ts`: append only after release. Run `node scripts/funeral-doc.mjs` after editing.
- Lines must not name weekdays or count days; the date is chosen separately.
- Harm detection is copied from Trial minus bereavement (a real death gets the "only resolutions" reply).
- Word lists miss things. Three rounds of fresh phrases each found distress that passed as a joke ("sometimes I think of ending things", "jibon ta ar bhalo lage na"). Always test with new phrases, and Part 3 must carry a quiet line for anyone with something heavier.
- Refusing people: a kin word or common name, or any entry of three words or fewer with no category and no doing-word. So some real one-word resolutions are refused (the message says how to rephrase), and a name added to a doing-word ("Rahim gym") is not caught.
- `window.funeralPreview(text, id)` exists for the tests until the Part 3 form replaces it; remove or keep deliberately. The specimen is "Wake up at 5am" (`sleep-1`).
- The first load now includes the bank (30 KB gzipped script); Part 3 may load it lazily.
- Owner still to read the Bangla. Not tried on a real phone.
