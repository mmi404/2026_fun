// Re-creates the trimmed fonts in games/trial/fonts (keeps the first load under budget).
// Run: node scripts/subset-fonts.mjs
// Fredericka the Great reserves its name (SIL OFL), so the trimmed file is renamed inside.
import { readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';
import { rename } from './font-names.mjs';

const chars = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join('');

const jobs = [
  // Verdict lettering: ASCII without the symbols no heading or name uses (each hatched glyph is
  // about 1 KB; a stray one falls back to the next face), plus typographic punctuation.
  ['fredericka-the-great/files/fredericka-the-great-latin-400-normal', 'verdict-en',
    chars(0x20, 0x7e).replace(/[<=>[\\\]^_`{|}~]/g, '') + '‘’“”–—…', 'Trial Verdict'],
  // Only the word on the language switch, so the English page need not load Bangla fonts.
  ['atma/files/atma-bengali-400-normal', 'switch-bn', 'বাংলা'],
];

for (const [src, out, text, family] of jobs) {
  const input = await readFile(`node_modules/@fontsource/${src}.woff2`);
  const trimmed = await subsetFont(input, text, { targetFormat: 'woff2' });
  const output = family ? await rename(trimmed, family) : trimmed;
  await writeFile(`games/trial/fonts/${out}.woff2`, output);
  console.log(out, output.length);
}
