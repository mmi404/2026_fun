import { rename, mkdir, rm } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { siteUrl } from './shared/site.ts';
import { slimHtml, socialTags, woff2Only, type Social } from './scripts/social.ts';

/** Drops the .woff fallbacks from the font packages' styles. */
const fonts: Plugin = {
  name: 'woff2-only',
  enforce: 'pre',
  transform: (code, id) => (/@fontsource.*\.css/.test(id) ? woff2Only(code) : undefined),
};

/**
 * Every games/<name>/ that has an index.html is a page, served at /<name>/. The public build
 * (Cloudflare sets WORKERS_CI; LIVE_ONLY=1 does the same here) holds only the games in games/live.json.
 */
const LIVE = JSON.parse(readFileSync(resolve(import.meta.dirname, 'games/live.json'), 'utf8')) as string[];
const liveOnly = Boolean(process.env.WORKERS_CI || process.env.LIVE_ONLY);
const GAMES = readdirSync(resolve(import.meta.dirname, 'games')).filter(
  (name) => existsSync(resolve(import.meta.dirname, 'games', name, 'index.html')) && (!liveOnly || LIVE.includes(name)),
);

/** SITE=trial builds that one game as a website of its own (scripts/build-site.mjs). */
const own = process.env.SITE;
if (own) {
  if (!GAMES.includes(own)) throw new Error(`No game called ${own}`);
  GAMES.splice(0, GAMES.length, own);
}

/** Chat preview tags for a page that has a social.json, and a smaller page. Built pages only. */
function pageHead(): Plugin {
  return {
    name: 'page-head',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { filename }) {
        const folder = dirname(filename);
        const game = folder === import.meta.dirname ? '' : basename(folder);
        const file = resolve(import.meta.dirname, game ? `games/${game}` : 'home', 'social.json');
        // a game still being built has none; a live one must (scripts/launch.test.ts)
        if (!existsSync(file)) return slimHtml(html);
        const social = JSON.parse(readFileSync(file, 'utf8')) as Social;
        const tags = socialTags(social, game && !own ? `/${game}/` : '/', siteUrl(process.env.SITE_URL));
        const icon = own ? html.replace('<link rel="icon" href="data:," />', '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />\n<link rel="license" href="/licenses.txt" />') : html;
        return slimHtml(icon).replace('</head>', () => `${tags}</head>`);
      },
    },
  };
}

function gamePages(): Plugin {
  let dist = '';
  return {
    name: 'game-pages',
    configResolved(config) {
      dist = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path = '', query] = (req.url ?? '').split('?');
        const suffix = query ? `?${query}` : '';
        const game = GAMES.find((g) => path === `/${g}` || path === `/${g}/`);
        if (!game) return next();
        if (!path.endsWith('/')) {
          res.writeHead(302, { Location: `/${game}/${suffix}` });
          return res.end();
        }
        req.url = `/games/${game}/index.html${suffix}`;
        next();
      });
    },
    async closeBundle() {
      if (own) await rename(resolve(dist, 'games', own, 'index.html'), resolve(dist, 'index.html'));
      else for (const game of GAMES) {
        await mkdir(resolve(dist, game), { recursive: true });
        await rename(resolve(dist, 'games', game, 'index.html'), resolve(dist, game, 'index.html'));
      }
      await rm(resolve(dist, 'games'), { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [fonts, pageHead(), gamePages()],
  define: { __SITE_URL__: JSON.stringify(process.env.SITE_URL ?? ''), __OWN_SITE__: Boolean(own) },
  build: {
    // Keep fonts as files so a page only downloads the ones it actually uses.
    assetsInlineLimit: 0,
    // every browser we serve preloads modules itself; the stand-in only costs bytes
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        ...(own ? {} : { home: resolve(import.meta.dirname, 'index.html') }),
        ...Object.fromEntries(
          GAMES.map((g) => [g, resolve(import.meta.dirname, `games/${g}/index.html`)]),
        ),
      },
    },
  },
  test: { include: ['shared/**/*.test.ts', 'games/**/*.test.ts', 'server/**/*.test.ts', 'scripts/**/*.test.ts'] },
});
