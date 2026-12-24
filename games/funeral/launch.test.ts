import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const read = (file: string) => readFileSync(resolve(import.meta.dirname, file));

it('has a 1200x630 preview picture under 200 KB, named by its social.json', () => {
  const jpeg = read('launch/og-funeral.jpg');
  let at = 2;
  while (![0xc0, 0xc1, 0xc2].includes(jpeg[at + 1]!)) at += 2 + jpeg.readUInt16BE(at + 2);
  expect([jpeg.readUInt16BE(at + 7), jpeg.readUInt16BE(at + 5)]).toEqual([1200, 630]);
  expect(jpeg.length).toBeLessThan(200 * 1024);
  expect(JSON.parse(read('social.json').toString()).image).toBe('/og-funeral.jpg');
});
