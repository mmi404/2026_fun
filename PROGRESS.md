# Overall progress

**Current:** each game is its own website (`docs/DEPLOY.md`). Next: the phone test, a native read of the Bangla, and the Firework rehearsal before Dec 31.

**Announcing:** a site being online is not the launch; the launch is when its link is shared. Dates: trial Dec 26, smash Dec 28, bomb Dec 29, firework Dec 30, funeral Jan 1.

| Game | Parts done | Live |
|---|---|---|
| trial | 6 of 6 | https://2026-on-trial.pages.dev |
| smash | 6 of 6 | https://smash-2026.pages.dev |
| bomb | 6 of 6 | https://pass-the-bomb-game.pages.dev |
| firework | 6 of 6 | https://one-global-firework.pages.dev |
| funeral | 6 of 6 | https://resolution-funeral.pages.dev |

## Decisions
- 2026-12-24: one repo instead of five (owner's choice).
- 2026-12-25: each folder is its own website, not one site with paths or subdomains (owner's choice). `games/live.json`, `scripts/go-live.mjs` and the home page belong to the earlier single site; they now serve local tests only.
- 2026-12-24: the judge is জজ সাহেব in Bangla, never হুজুর, which mostly means a cleric in Dhaka and could offend. Owner to confirm.
- 2026-12-24: all five games are built in parallel, each in its own worktree (see `docs/SERIES.md`).
- 2026-12-24: on wide screens the home table lies in two or three uneven columns once more than one game is live; pictures below the first load only when nearly in sight.
