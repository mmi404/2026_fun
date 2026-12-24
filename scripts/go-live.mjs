/**
 * Puts a finished game on the public site: node scripts/go-live.mjs bomb
 * Adds it to games/live.json and the home table and publishes its chat preview picture.
 * Then run the tests, commit and push to main: the push is what publishes it.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.env.GO_LIVE_ROOT ?? resolve(import.meta.dirname, '..');
const at = (path) => resolve(root, path);
const stop = (why) => {
  console.error(why);
  process.exit(1);
};

const game = process.argv[2] ?? '';
if (!/^[a-z]+$/.test(game) || !existsSync(at(`games/${game}/index.html`))) stop('Which game? For example: node scripts/go-live.mjs bomb');

const live = JSON.parse(readFileSync(at('games/live.json'), 'utf8'));
if (live.includes(game)) stop(`${game} is live already.`);
for (const file of ['social.json', 'thing/thing.ts', `launch/og-${game}.jpg`])
  if (!existsSync(at(`games/${game}/${file}`))) stop(`Not ready: games/${game}/${file} is missing.`);

const things = readFileSync(at('home/things.ts'), 'utf8');
const list = /THINGS: Thing\[\] = \[([^\]]*)\];/;
const typeImport = "import type { Thing } from './thing';";
if (!list.test(things) || !things.includes(typeImport)) stop('home/things.ts has changed shape: add the game by hand.');

writeFileSync(at('games/live.json'), `${JSON.stringify([...live, game])}\n`);
writeFileSync(
  at('home/things.ts'),
  things
    .replace(typeImport, `import { thing as ${game} } from '../games/${game}/thing/thing';\n${typeImport}`)
    .replace(list, (_, names) => `THINGS: Thing[] = [${names}, ${game}];`),
);
copyFileSync(at(`games/${game}/launch/og-${game}.jpg`), at(`public/og-${game}.jpg`));
console.log(`${game} will be public after the next push to main. Test first: npm test && npm run e2e`);
