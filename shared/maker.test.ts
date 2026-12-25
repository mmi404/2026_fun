import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import sites from '../games/sites.json';
import { MAKER, makerText } from './maker';

test('the line names the maker in both languages and leads to a secure address', () => {
  expect(new URL(MAKER.url).protocol).toBe('https:');
  for (const text of Object.values(makerText)) expect(text).toContain(MAKER.name);
  expect(makerText.bn).toMatch(/[\u0980-\u09ff]/);
});

test.each(Object.keys(sites))('%s has the line', (game) => {
  expect(readFileSync(`games/${game}/index.html`, 'utf8')).toContain('<a class="maker"></a>');
  expect(readFileSync(`games/${game}/src/main.ts`, 'utf8')).toContain('showMaker(');
  expect(readFileSync(`games/${game}/src/style.css`, 'utf8')).toMatch(/\n\.maker \{/);
});
