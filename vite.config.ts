import { rename, mkdir, rm } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/** Every games/<name>/ that has an index.html is a page, served at /<name>/. */
const GAMES = readdirSync(resolve(import.meta.dirname, 'games')).filter((name) =>
  existsSync(resolve(import.meta.dirname, 'games', name, 'index.html')),
);

function gamePages(): Plugin {
  return {
    name: 'game-pages',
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
      const dist = resolve(import.meta.dirname, 'dist');
      for (const game of GAMES) {
        await mkdir(resolve(dist, game), { recursive: true });
        await rename(resolve(dist, 'games', game, 'index.html'), resolve(dist, game, 'index.html'));
      }
      await rm(resolve(dist, 'games'), { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [gamePages()],
  build: {
    // Keep fonts as files so a page only downloads the ones it actually uses.
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        ...Object.fromEntries(
          GAMES.map((g) => [g, resolve(import.meta.dirname, `games/${g}/index.html`)]),
        ),
      },
    },
  },
  test: { include: ['shared/**/*.test.ts', 'games/**/*.test.ts'] },
});
