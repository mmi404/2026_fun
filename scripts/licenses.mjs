// Writes public/licenses.txt: the licence of every font the site serves. Run after adding a font:
//   node scripts/licenses.mjs
import { readFile, writeFile } from 'node:fs/promises';

/** package under @fontsource, the font's name, and how our copy differs */
const FONTS = [
  ['anek-bangla', 'Anek Bangla', 'Bengali and Latin subsets as published by Fontsource.'],
  ['atma', 'Atma', 'Bengali and Latin subsets as published by Fontsource. The language switch also uses a further trimmed copy (only the word "বাংলা").'],
  ['fredericka-the-great', 'Fredericka the Great', 'Modified: trimmed to most of printable ASCII and typographic punctuation. "Fredericka the Great" is a Reserved Font Name, so our modified file is renamed "Trial Verdict".'],
  ['bowlby-one', 'Bowlby One', 'Latin subset as published by Fontsource.'],
  ['baloo-da-2', 'Baloo Da 2', 'Bengali and Latin subsets as published by Fontsource.'],
  ['galada', 'Galada', 'Bengali subset as published by Fontsource.'],
  ['shrikhand', 'Shrikhand', 'Latin subset as published by Fontsource.'],
  ['noto-serif-bengali', 'Noto Serif Bengali', 'Bengali subset as published by Fontsource. A language switch and one object on the home page use further trimmed copies.'],
  ['old-standard-tt', 'Old Standard TT', 'Latin subset as published by Fontsource.'],
  ['pirata-one', 'Pirata One', 'Latin subset as published by Fontsource.'],
  ['shippori-mincho', 'Shippori Mincho', 'Latin subset as published by Fontsource.'],
  ['reenie-beanie', 'Reenie Beanie', 'Latin subset as published by Fontsource.'],
  ['tiro-bangla', 'Tiro Bangla', 'Bengali and Latin subsets as published by Fontsource.'],
];

const parts = [];
for (const [dir, name, change] of FONTS) {
  const licence = await readFile(`node_modules/@fontsource/${dir}/LICENSE`, 'utf8');
  parts.push(`${name}\n${change}\n\n${licence.replace(/\r/g, '').trim()}\n`);
}
const intro = `Fonts used on this site\n\nEach is licensed under the SIL Open Font License, Version 1.1. Its copyright notice and the licence follow.\n`;
await writeFile('public/licenses.txt', `${intro}\n${parts.join(`\n${'='.repeat(70)}\n\n`)}`);
console.log('public/licenses.txt', parts.length, 'fonts');
