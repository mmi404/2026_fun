// Re-creates games/firework/fonts: the one Bangla word on the English page's language switch, and the
// few Bangla words on the home table's object (read from thing.ts; run again if they change).
// Run: node scripts/firework-fonts.mjs
import { readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const input = await readFile(
  'node_modules/@fontsource/noto-serif-bengali/files/noto-serif-bengali-bengali-500-normal.woff2',
);
const thing = await readFile('games/firework/thing/thing.ts', 'utf8');
const table = [...thing.matchAll(/bn: '([^']+)'/g)].map((m) => m[1]).join(' ');

for (const [name, text] of [['switch-bn', 'বাংলা'], ['table-bn', table]]) {
  const output = await subsetFont(input, text, { targetFormat: 'woff2' });
  await writeFile(`games/firework/fonts/${name}.woff2`, output);
  console.log(name, output.length);
}
