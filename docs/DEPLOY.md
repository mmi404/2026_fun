# Putting the site online

For the owner. No Cloudflare experience needed; about 15 minutes; free plan, no card.
Screen names were checked against Cloudflare's documentation source on 2026-12-24. If a label differs, look for the nearest one.

## First time
1. Sign up at https://dash.cloudflare.com and confirm your email.
2. In the dashboard open **Workers & Pages**. Your account has a subdomain ending `.workers.dev`; **Change** next to **Your subdomain** lets you pick its name. It becomes part of the public address, so choose it before sharing any link.
3. Still in **Workers & Pages**, select **Create application**, then **GitHub**. Sign in to GitHub when asked and give the Cloudflare app access to the `2026_fun` repository.
4. Select the repository and set:

| Setting | Value |
|---|---|
| Project (Worker) name | `fun2026` (must be exactly this, or the build fails) |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | leave empty |

5. Select **Save and Deploy** and wait for the build to finish. Node is set by the `.node-version` file (22), so there is nothing to choose.

## The address
It will be `https://fun2026.<your-subdomain>.workers.dev`. The game is at `/trial/`.

## Set SITE_URL, then build once more
Chat previews need the whole address, which is only known after the first deploy.
1. **Workers & Pages** > `fun2026` > **Settings** > **Build** > **Build variables and secrets**.
2. Add `SITE_URL` with value `https://fun2026.<your-subdomain>.workers.dev` (no slash at the end). Save.
3. Build again: retry the last build (**Deployments** tab, **View build history**), or push any commit.
4. Also in **Settings** > **Build** > **Branch control**, untick **Enable Preview Builds**: the other branches are work in progress.

## Check it works
- `/` shows the table with the calendar; `/trial/` plays in both languages.
- `/api/trial/counts` shows four numbers, all 0 at first. Play once, switch to another app, reload: `confessions` has gone up (not if your browser sends Do Not Track).
- `/licenses.txt` opens.
- View the source of `/trial/`: `og:image` holds your full address, and that address shows the picture.
- Paste the `/trial/` link into a WhatsApp chat with yourself: picture and title appear. Facebook remembers old previews; refresh them at https://developers.facebook.com/tools/debug/.

## Making a game public
Only games named in `games/live.json` are published; the others stay out of the public build even though their code is on `main`. To launch one, add its name there and its line in `home/things.ts`, then push.

## Updating
Every push to `main` builds and deploys by itself. Builds are listed under **Deployments**, **View build history**.

## Roll back
**Workers & Pages** > `fun2026` > **Deployments** > the three dots beside the last good version > **Rollback**. The next push to `main` replaces it again, so fix or revert in Git too.
A rollback does not undo stored numbers, and Cloudflare refuses one across a new Durable Object migration (see `docs/SERVER.md`).

## If it fails
- Build log says the name does not match: rename the Worker to `fun2026`.
- Preview has no picture: `SITE_URL` missing or wrong, or no build since you set it.
- The game works but counts stay 0: nothing is broken for players. Look at the Worker's logs.
- Daily limit (100,000 requests to `/api`): pages keep working, counting stops until 6 AM Dhaka.

## 10-minute phone test
Do it once on an iPhone and once on an Android phone, with the live link.

| # | Do | Look for |
|---|---|---|
| 1 | Open `/trial/`, sound on, silent switch off. Confess. | Chalk, murmur, gavel; mute works. On iPhone note whether the silent switch mutes it. |
| 2 | Tap the lines and type. | Keyboard does not cover the box or the "I did it" note; no zoom jump; Enter submits. |
| 3 | Share the verdict to **WhatsApp**. | Picture arrives whole; address at the bottom is the live one. |
| 4 | Share to **Messenger**. | Same. |
| 5 | Share to **Instagram** (story). | Top and bottom bars cover nothing important. |
| 6 | Share to **Facebook**; also use "Save the picture". | Picture posts; saved file is in Photos or Downloads. |
| 7 | Sue a friend, send the summons to the other phone **in Messenger**, tap it there. | Preview picture; summons opens with the right name; plead works inside Messenger's browser; try Share and Save there too (they may be blocked). |
| 8 | Switch to বাংলা, confess in Bangla, read verdict and card. | Joined letters and vowel signs correct, nothing cut off; ask a native reader about the wording. |
| 9 | On the oldest phone you can find, load on mobile data. | Judge appears within a few seconds; drawing, gavel and shake run without freezing. |
| 10 | Add the home page to the home screen (optional). | The judge icon; no install prompt appears by itself. |

Note the phone, app and step for anything that fails.
