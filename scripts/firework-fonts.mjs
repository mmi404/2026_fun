// Re-creates games/firework/fonts: the one Bangla word on the English page's language switch.
// Run: node scripts/firework-fonts.mjs
import { readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const input = await readFile(
  'node_modules/@fontsource/noto-serif-bengali/files/noto-serif-bengali-bengali-500-normal.woff2',
);
const output = await subsetFont(input, 'বাংলা', { targetFormat: 'woff2' });
await writeFile('games/firework/fonts/switch-bn.woff2', output);
console.log('switch-bn', output.length);
