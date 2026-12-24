# Progress

**Now:** Part 5, flowers.

| Part | Status | Commit | Notes |
|---|---|---|---|
| 1 | built, awaiting review | | card at `/funeral/`, relief ornament, EN and BN; 7 browser tests |
| 2 | built, awaiting review | | `src/fate/`; 91 sets per language in `docs/epitaphs.md`; 202 unit and 10 browser tests |
| 3 | done | | the question before unrecognised words; form, 3.5 s pressing, bell and mute |
| 4 | done | | 1080x1920 picture, share sheet, `#f=` link, invitation view; 849 unit tests (whole repo), 36 funeral browser tests in about 16 s |
| 5 | not started | | |
| 6 | not started | | |

## Decisions
- 2026-12-24: visual direction and parts fixed after design research (see DESIGN.md).
- 2026-12-24 (Part 1): added a broken column beside the willow, urn and hourglass (classic mourning ornament, balances the willow). The stopped alarm clock is the hidden joke; a deflated dumbbell was tried and dropped because it read as two stones. Cloth is `#34302c` so the black border stands out. No palette or fonts changed.
- 2026-12-24 (Part 2): prayer and other faith resolutions get a gentle refusal, not a funeral (no real religion). Kind replies are a plain warm-white page with no black, cloth or card.

- 2026-12-24 (review): the lead widened distress screening, and two rounds of unseen phrases still got through. So Part 3 asks before any resolution the game does not recognise as everyday ("general"): an ordinary one, or something heavier? No joke is shown until the player says ordinary.

- 2026-12-24 (Part 3): `fate()` returns `{kind:'ask'}` for anything not refused but not clearly everyday: general words not wholly on the harmless list, heavy words or first-person shapes in any category (`src/fate/ask.ts`), and short unknown entries that used to be refused as names. Known-category resolutions otherwise go straight through. A plain name answered "ordinary" now gets a card: the player is trusted.
- 2026-12-24 (Part 3): the landing page stays the specimen card; "Arrange a funeral" opens the form. The form is plain card stock with a thin black edge and no emboss. A quiet line under it speaks to anyone carrying something heavier. No helpline numbers anywhere.
- 2026-12-24 (Part 4): the share picture is the sender's card ("In Affectionate Remembrance of"); the link shows the friend "You are invited to the funeral of". A link with refused, unconfirmed or damaged words shows a plain page that does not repeat them (care words get the care message). No palette, font or layout rule changed; the only new fill is a cream "send" button on the cloth.
- 2026-12-24 (Part 4): love-6 Bangla "গত পরশু সালের" replaced with "দুই বছর আগের".

- 2026-12-24 (review of Parts 3-4): a joke comes at once only when every word is known to be plain (`PLAIN`, `HARMLESS`, topic words); one unknown word in any category asks first. This replaced hunting for bad words, which kept missing. Bangla corrected after an edit pass.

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
- The specimen is "Wake up at 5am" (`sleep-1`). `window.funeralPreview` is gone; tests show a chosen set by building a link.
- The first load now includes the bank (30 KB gzipped script); Part 3 may load it lazily.
- Owner still to read the Bangla. Not tried on a real phone.

Parts 3 and 4
- 62 fresh phrases written before the question existed (`src/fate/unseen.test.ts`): 20 missed their mark on the first try, 6 of them with a joke (a relative entering a room, not being fed, not waking up, strangling in romanised Bangla, "learn to live after mum", not getting up "ever"). All six are asked or refused now, but the phrases are no longer unseen: test with new ones.
- Distress inside a known category with none of the listed words or shapes still gets a card. This is the main remaining risk.
- The question is frequent for general resolutions ("be kinder", "travel more"). That is intended; widen `HARMLESS` and `PLAIN` in `ask.ts` only for things that cannot be read two ways.
- `cleanName` runs until it stops changing, so the name in a link gives the same entry and date.
- The picture restrikes the emboss with canvas shadows from `embossGroups()`; no SVG or `ctx.filter`. It is made as soon as the card is shown, because a share sheet must be opened inside the tap.
- `vite preview` keeps running if only its `npx` wrapper is killed; start it with `node node_modules/vite/bin/vite.js preview` for screenshots (`scripts/funeral-shots.mjs`).
- Not yet tried: a real phone, Safari, the bell by ear, the share sheet with real apps, a native read of the new Bangla. `shared/site.ts` has no address, so none is printed.
