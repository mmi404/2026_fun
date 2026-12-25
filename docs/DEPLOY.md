# The five websites

Each game folder is its own website on Cloudflare Pages (free plan). There is no shared site, home page or subdomain. Set up on 2026-12-25 through the Cloudflare connector.

| Folder | Website | Pages project |
|---|---|---|
| `games/trial` | https://trial.mmi404.com | `2026-on-trial` |
| `games/smash` | https://smash.mmi404.com | `smash-2026` |
| `games/bomb` | https://passthebomb.mmi404.com | `pass-the-bomb-game` |
| `games/firework` | https://firework.mmi404.com | `one-global-firework` |
| `games/funeral` | https://funeral.mmi404.com | `resolution-funeral` |

Names and addresses are in `games/sites.json`. The address goes into the preview tags and onto every shared picture, so changing one breaks links already sent. The old `https://<project>.pages.dev` addresses still open the same games.

Each address is a custom domain on its Pages project plus a proxied CNAME record in the `mmi404.com` zone. The other records in that zone belong to other sites: leave them alone. That zone adds Cloudflare's visitor script to pages by default; ours opt out (`no-transform` in `_headers`). Visitor totals without a script are in the dashboard: `mmi404.com` > **Analytics**.

The line at the foot of each game ("Made by mmi404") comes from `shared/maker.ts`.

## How it works
- **A push does not rebuild the sites yet** (checked 2026-12-25). Cloudflare can read this public repo but gets no notice of pushes, most likely because its GitHub app was given only some repositories. Start a build through the Cloudflare connector: `POST /accounts/{id}/pages/projects/<project>/deployments` with form field `branch=main`. To make pushes rebuild all five: GitHub > **Settings** > **Applications** > **Cloudflare Workers and Pages** > **Configure**, and add `2026_fun`.
- Settings of each project: build command `node scripts/build-site.mjs <game>`, output `sites/<game>`, preview builds off. Nothing else needs setting: the address comes from `games/sites.json`.
- `npm run sites` makes the same five folders here. `scripts/build-site.test.ts` checks them.
- Behind them is one hidden Worker, `fun2026-api` (`wrangler.api.jsonc`), which keeps counts, bombs, the sky and the flowers. It has no public address. Each site has a service binding `API` to it, and passes on only `/api/<its own game>/*`.
- **The hidden Worker does not update on push.** After a change under `server/`, `games/*/server.ts` or `games/*/src/server/`, run `npm run deploy` on a computer signed in with `npx wrangler login`, or upload it through the connector.
- Daily limit, all five together: 100,000 API requests, until 6 AM Dhaka. Above it pages still open and games still play, but counting, bombs, orders and flowers stop.

## Changing or stopping one site
- Bad version: **Workers & Pages** > the project > **Deployments** > three dots beside the last good one > **Rollback**. The next build replaces it, so fix or revert in Git too.
- Facebook remembers old previews; refresh at https://developers.facebook.com/tools/debug/.

## 10-minute phone test
Do it once on an iPhone and once on an Android phone, with the live link.

| # | Do | Look for |
|---|---|---|
| 1 | Open the Trial, sound on, silent switch off. Confess. | Chalk, murmur, gavel; mute works. On iPhone note whether the silent switch mutes it. |
| 2 | Tap the lines and type. | Keyboard does not cover the box or the "I did it" note; no zoom jump; Enter submits. |
| 3 | Share the verdict to **WhatsApp**. | Picture arrives whole; address at the bottom is the live one. |
| 4 | Share to **Messenger**. | Same. |
| 5 | Share to **Instagram** (story). | Top and bottom bars cover nothing important. |
| 6 | Share to **Facebook**; also use "Save the picture". | Picture posts; saved file is in Photos or Downloads. |
| 7 | Sue a friend, send the summons to the other phone **in Messenger**, tap it there. | Preview picture; summons opens with the right name; plead works inside Messenger's browser; try Share and Save there too (they may be blocked). |
| 8 | Switch to বাংলা, confess in Bangla, read verdict and card. | Joined letters and vowel signs correct, nothing cut off; ask a native reader about the wording. |
| 9 | On the oldest phone you can find, load on mobile data. | Judge appears within a few seconds; drawing, gavel and shake run without freezing. |
| 10 | Add the Trial to the home screen (optional). | The gavel or judge icon; no install prompt appears by itself. |

Note the phone, app and step for anything that fails.
