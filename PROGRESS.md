# Overall progress

**Current:** All five games are built and wait for the owner to connect Cloudflare (`docs/DEPLOY.md`) and test on phones.

**Launching a game:** `node scripts/go-live.mjs <game>`, run the tests, commit, push to `main`. Only games in `games/live.json` are public. Dates: trial Dec 26, smash Dec 28, bomb Dec 29, firework Dec 30, funeral Jan 1.

| Game | Parts done | Live |
|---|---|---|
| trial | 6 of 6 built, not deployed | no |
| smash | 6 of 6 built, not deployed | no |
| bomb | 6 of 6 built, not deployed | no |
| firework | 6 of 6 built, not deployed | no |
| funeral | 6 of 6 built, not deployed | no |

## Decisions
- 2026-12-24: one repo and one website instead of five repos (owner's choice).
- 2026-12-24: the judge is জজ সাহেব in Bangla, never হুজুর, which mostly means a cleric in Dhaka and could offend. Owner to confirm.
- 2026-12-24: all five games are built in parallel, each in its own worktree (see `docs/SERIES.md`).
- 2026-12-24: on wide screens the home table lies in two or three uneven columns once more than one game is live; pictures below the first load only when nearly in sight.
