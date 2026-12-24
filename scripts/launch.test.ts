/** What a build puts out: chat preview tags, pictures, licences. */
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { describe, expect, it, test } from 'vitest';
import { readNames } from './font-names.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path: string) => readFileSync(resolve(root, path));

async function built(siteUrl: string) {
  const outDir = mkdtempSync(join(tmpdir(), 'fun2026-'));
  const before = process.env.SITE_URL;
  process.env.SITE_URL = siteUrl;
  try {
    await build({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', build: { outDir, emptyOutDir: true } });
    return Object.fromEntries(['index.html', 'trial/index.html'].map((p) => [p, readFileSync(join(outDir, p), 'utf8')]));
  } finally {
    if (before === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = before;
    rmSync(outDir, { recursive: true, force: true });
  }
}

const meta = (html: string, name: string) => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];

describe('chat preview tags', () => {
  test('with SITE_URL: whole addresses on home and the trial', async () => {
    const pages = await built('https://fun.example.workers.dev/');
    for (const [page, path] of [['index.html', '/'], ['trial/index.html', '/trial/']] as const) {
      const html = pages[page]!;
      expect(meta(html, 'og:url')).toBe(`https://fun.example.workers.dev${path}`);
      expect(meta(html, 'og:image')).toBe('https://fun.example.workers.dev/og.jpg');
      expect(meta(html, 'twitter:image')).toBe('https://fun.example.workers.dev/og.jpg');
      expect(meta(html, 'twitter:card')).toBe('summary_large_image');
      expect(meta(html, 'og:title')).toContain('2026');
      expect(meta(html, 'og:description')).toMatch(/[\u0980-\u09ff]/);
    }
  });

  test('without it: no tag that needs an address', async () => {
    for (const html of Object.values(await built(''))) {
      expect(meta(html, 'og:title')).toBeTruthy();
      expect(html).not.toMatch(/og:url|og:image|twitter:|localhost/);
    }
  });
});

test('the preview picture is 1200x630 and under 200 KB', () => {
  const jpeg = read('public/og.jpg');
  let at = 2;
  while (![0xc0, 0xc1, 0xc2].includes(jpeg[at + 1]!)) at += 2 + jpeg.readUInt16BE(at + 2);
  expect([jpeg.readUInt16BE(at + 7), jpeg.readUInt16BE(at + 5)]).toEqual([1200, 630]);
  expect(statSync(resolve(root, 'public/og.jpg')).size).toBeLessThan(200 * 1024);
});

test('every font package in use has its licence published', () => {
  const licences = read('public/licenses.txt').toString();
  const source = ['games', 'home']
    .flatMap((dir) => (readdirSync(resolve(root, dir), { recursive: true }) as string[]).map((f) => `${dir}/${f}`))
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => read(f).toString())
    .join('\n');
  const used = new Set([...source.matchAll(/@fontsource\/([a-z0-9-]+)\//g)].map((m) => m[1]!));
  expect(used.size).toBeGreaterThan(2);
  for (const name of used) {
    const { family } = JSON.parse(read(`node_modules/@fontsource/${name}/metadata.json`).toString()) as { family: string };
    expect(licences).toContain(`${family}\n`);
  }
});

test('the trimmed verdict font does not carry its reserved name', async () => {
  const names = await readNames(read('games/trial/fonts/verdict-en.woff2'));
  for (const { id, text } of names) if (id !== 0) expect(text).not.toMatch(/fredericka/i);
});

describe('games that are live', () => {
  const live = JSON.parse(readFileSync('games/live.json', 'utf8')) as string[];
  const things = readFileSync('home/things.ts', 'utf8');
  it.each(live)('%s has a page, preview tags and its object on the home table', (name) => {
    expect(existsSync(`games/${name}/index.html`)).toBe(true);
    expect(existsSync(`games/${name}/social.json`)).toBe(true);
    expect(things).toContain(`../games/${name}/thing/thing`);
  });
  it('and nothing else is on the table', () => expect(things.match(/games\/\w+\/thing/g)).toHaveLength(live.length));
});
