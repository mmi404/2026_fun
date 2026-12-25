/**
 * One game as a website of its own: node scripts/build-site.mjs trial   (or: all)
 * Leaves sites/<game>/ ready for Cloudflare Pages: the game is the front page, and only
 * /api/<game>/* runs code, which hands the request to the hidden Worker (docs/DEPLOY.md).
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const sites = JSON.parse(readFileSync(resolve(root, 'games/sites.json'), 'utf8'));
const asked = process.argv[2] ?? '';
const games = asked === 'all' ? Object.keys(sites) : [asked];

/** The one line of server code each site has. It can reach its own game's API and no other. */
const worker = (game) => `export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    return pathname.startsWith('/api/${game}/') ? env.API.fetch(request) : new Response('Not found', { status: 404 });
  },
};
`;

for (const game of games) {
  if (!sites[game]) throw new Error(`Which game? One of ${Object.keys(sites).join(', ')}, or all`);
  const out = resolve(root, 'sites', game);
  const { status } = spawnSync(process.execPath, [resolve(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'warn'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, SITE: game, SITE_URL: `https://${sites[game].address}`, LIVE_ONLY: '', WORKERS_CI: '' },
  });
  if (status) process.exit(status);

  // public/ was made for the shared site and wears the Trial's pictures
  const picture = JSON.parse(readFileSync(resolve(root, `games/${game}/social.json`), 'utf8')).image.slice(1);
  if (picture !== 'og.jpg') {
    rmSync(resolve(out, 'og.jpg'), { force: true });
    rmSync(resolve(out, 'apple-touch-icon.png'), { force: true });
    copyFileSync(resolve(root, `games/${game}/launch/${picture}`), resolve(out, picture));
  }
  const icon = resolve(root, `games/${game}/launch/icon.svg`);
  if (existsSync(icon)) copyFileSync(icon, resolve(out, 'favicon.svg'));
  // the domain is set to add Cloudflare's visitor script to every page; ours take no outside script
  appendFileSync(resolve(out, '_headers'), '\n/\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n');
  writeFileSync(resolve(out, '_routes.json'), `${JSON.stringify({ version: 1, include: [`/api/${game}/*`], exclude: [] })}\n`);
  writeFileSync(resolve(out, '_worker.js'), worker(game));
  console.log(`sites/${game} for https://${sites[game].address}`);
}
