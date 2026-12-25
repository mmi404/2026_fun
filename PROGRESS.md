# Overall progress

**Current:** each game is its own website (`docs/DEPLOY.md`). Next: the phone test, a native read of the Bangla, and the Firework rehearsal before Dec 31.

**Announcing:** a site being online is not the launch; the launch is when its link is shared. Dates: trial Dec 26, smash Dec 28, bomb Dec 29, firework Dec 30, funeral Jan 1.

| Game | Parts done | Live |
|---|---|---|
| trial | 6 of 6 | https://trial.mmi404.com |
| smash | 6 of 6 | https://smash.mmi404.com |
| bomb | 6 of 6 | https://passthebomb.mmi404.com |
| firework | 6 of 6 | https://firework.mmi404.com |
| funeral | 6 of 6 | https://funeral.mmi404.com |

## Decisions
- 2026-12-25: Pass the Bomb got a much stronger bang and fuse; the sound tools it shares with Smash are in `shared/tape.ts`, measured by `scripts/sound.mjs` (owner's request).
- 2026-12-25: Pass the Bomb made plain like Smash: no border but the burning fuse, solid lettering, bigger tiger (owner's request).
- 2026-12-25: Smash got a hammer and a stamp to strike with, and much stronger sound (owner's request).
- 2026-12-25: Smash made calmer after the owner tried it: plain background, no borders, bigger and wider bottle, larger words in solid colours instead of two-tone (see its DESIGN.md, "Focus rule").
- 2026-12-25: the games stay free and without adverts; income is to come from branded versions. Each game carries one line, "Made by mmi404 · Want one for your brand?", to www.mmi404.com (owner's choice). Hidden on the serious pages (Trial, Funeral), while a bomb is ticking, and on screens 640 px high or less.
- 2026-12-25: each game has its own address on mmi404.com (owner's choice).
- 2026-12-24: one repo instead of five (owner's choice).
- 2026-12-25: each folder is its own website, not one site with paths or subdomains (owner's choice). `games/live.json`, `scripts/go-live.mjs` and the home page belong to the earlier single site; they now serve local tests only.
- 2026-12-24: the judge is জজ সাহেব in Bangla, never হুজুর, which mostly means a cleric in Dhaka and could offend. Owner to confirm.
- 2026-12-24: all five games are built in parallel, each in its own worktree (see `docs/SERIES.md`).
- 2026-12-24: on wide screens the home table lies in two or three uneven columns once more than one game is live; pictures below the first load only when nearly in sight.
