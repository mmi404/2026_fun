# 2026_fun

Five year-end web games, each its own website (`docs/DEPLOY.md`). `docs/SERIES.md` holds the overall plan, method and limits.

Before any work read, in order: `PROGRESS.md` (which game is current), then that game's `PROGRESS.md`, `DESIGN.md` (binding) and current part in `PLAN.md`.

Layout
- `games/<name>/`: one game, with its page, code, tests, design and memory
- `shared/`: plumbing only, never visual styles
- `docs/`: series-wide plan

Rules
- One part at a time. A part is finished when the build and tests pass, phone screenshots are checked and `PROGRESS.md` is updated.
- Do not change colours, fonts or layout rules in a `DESIGN.md` without recording the reason under Decisions in that game's `PROGRESS.md`.
- Player-facing text lives in language files, English and Bangla together.
- No secrets or personal data in the repo.
