/** Each game as a website of its own (scripts/build-site.mjs). */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';

const root = resolve(import.meta.dirname, '..');
const sites = JSON.parse(readFileSync(resolve(root, 'games/sites.json'), 'utf8')) as Record<string, { project: string; address: string }>;
const games = Object.keys(sites);

beforeAll(() => {
  execFileSync(process.execPath, [resolve(root, 'scripts/build-site.mjs'), 'all'], { cwd: root, stdio: 'pipe' });
}, 120_000);

test('every game has a site, each with its own address', () => {
  const pages = readdirSync(resolve(root, 'games')).filter((g) => existsSync(resolve(root, 'games', g, 'index.html')));
  expect([...games].sort()).toEqual([...pages].sort());
  for (const key of ['project', 'address'] as const) expect(new Set(Object.values(sites).map((s) => s[key])).size).toBe(games.length);
});

describe.each(games)('%s', (game) => {
  const file = (path: string) => resolve(root, 'sites', game, path);
  const text = (path: string) => readFileSync(file(path), 'utf8');
  const address = `https://${sites[game]!.address}`;

  test('is the front page, with a preview picture and icon that exist', () => {
    const html = text('index.html');
    expect(html).toContain(`property="og:url" content="${address}/"`);
    const image = html.match(/property="og:image" content="([^"]*)"/)![1]!;
    expect(image.startsWith(`${address}/`)).toBe(true);
    expect(statSync(file(image.slice(address.length + 1))).size).toBeLessThan(200 * 1024);
    expect(html).toContain('href="/favicon.svg"');
    for (const [, path] of html.matchAll(/(?:src|href)="\/([^"]+)"/g)) expect(existsSync(file(path!)), path).toBe(true);
  });

  test('carries no other game', () => {
    expect(readdirSync(file('.')).filter((name) => games.includes(name) || name === 'games')).toEqual([]);
  });

  test('passes on its own API and nothing else', async () => {
    expect(JSON.parse(text('_routes.json'))).toEqual({ version: 1, include: [`/api/${game}/*`], exclude: [] });
    const { default: site } = await import(/* @vite-ignore */ `data:text/javascript,${encodeURIComponent(text('_worker.js'))}`);
    const env = { API: { fetch: () => new Response('api') } };
    const ask = async (path: string) => (await site.fetch(new Request(address + path), env)).status;
    expect(await ask(`/api/${game}/counts`)).toBe(200);
    for (const other of games.filter((g) => g !== game)) expect(await ask(`/api/${other}/counts`)).toBe(404);
  });
});

test('the hidden Worker has the same stores as the local one, and no public address', () => {
  const config = (name: string) => JSON.parse(readFileSync(resolve(root, name), 'utf8').replace(/^\s*\/\/.*$/gm, ''));
  const [api, local] = [config('wrangler.api.jsonc'), config('wrangler.jsonc')];
  expect(api.durable_objects).toEqual(local.durable_objects);
  expect(api.migrations).toEqual(local.migrations);
  expect([api.workers_dev, api.preview_urls, api.routes]).toEqual([false, false, undefined]);
});
