// Reads and rewrites the names inside a font file.
import { createRequire } from 'node:module';

const fontverter = createRequire(import.meta.url)('fontverter');
const NAME = 'name';

const tables = (sfnt) =>
  Array.from({ length: sfnt.readUInt16BE(4) }, (_, i) => {
    const at = 12 + i * 16;
    const offset = sfnt.readUInt32BE(at + 8);
    return { tag: sfnt.toString('latin1', at, at + 4), data: sfnt.subarray(offset, offset + sfnt.readUInt32BE(at + 12)) };
  });

const utf16 = (platform) => platform === 0 || platform === 3;

function records(table) {
  const strings = table.readUInt16BE(4);
  return Array.from({ length: table.readUInt16BE(2) }, (_, i) => {
    const [platform, encoding, language, id, length, offset] = Array.from({ length: 6 }, (_, k) => table.readUInt16BE(6 + i * 12 + k * 2));
    const raw = Buffer.from(table.subarray(strings + offset, strings + offset + length));
    const text = utf16(platform) ? raw.swap16().toString('utf16le') : raw.toString('latin1');
    return { platform, encoding, language, id, text };
  });
}

function nameTable(list) {
  const texts = list.map((r) => (utf16(r.platform) ? Buffer.from(r.text, 'utf16le').swap16() : Buffer.from(r.text, 'latin1')));
  const head = Buffer.alloc(6 + list.length * 12);
  head.writeUInt16BE(list.length, 2);
  head.writeUInt16BE(head.length, 4);
  let offset = 0;
  list.forEach((r, i) => {
    [r.platform, r.encoding, r.language, r.id, texts[i].length, offset].forEach((n, k) => head.writeUInt16BE(n, 6 + i * 12 + k * 2));
    offset += texts[i].length;
  });
  return Buffer.concat([head, ...texts]);
}

const checksum = (data) => {
  const whole = Buffer.alloc((data.length + 3) & ~3);
  data.copy(whole);
  let sum = 0;
  for (let i = 0; i < whole.length; i += 4) sum = (sum + whole.readUInt32BE(i)) >>> 0;
  return sum;
};

function rebuild(sfnt, list) {
  const count = list.length;
  const directory = Buffer.alloc(12 + count * 16);
  sfnt.copy(directory, 0, 0, 12);
  const bodies = [];
  let offset = directory.length;
  let head = 0;
  list.forEach(({ tag, data }, i) => {
    const body = Buffer.alloc((data.length + 3) & ~3);
    data.copy(body);
    if (tag === 'head') {
      body.writeUInt32BE(0, 8);
      head = offset;
    }
    directory.write(tag, 12 + i * 16, 'latin1');
    directory.writeUInt32BE(checksum(body), 16 + i * 16);
    directory.writeUInt32BE(offset, 20 + i * 16);
    directory.writeUInt32BE(data.length, 24 + i * 16);
    bodies.push(body);
    offset += body.length;
  });
  const font = Buffer.concat([directory, ...bodies]);
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, head + 8);
  return font;
}

/** Every name record of a font file, as { id, text, ... }. */
export async function readNames(input) {
  const sfnt = await fontverter.convert(input, 'sfnt');
  return records(tables(sfnt).find((t) => t.tag === NAME).data);
}

/**
 * The same font under another family name, as woff2. The copyright notice (record 0) is left as it
 * is, as the licence asks; records that only name or identify the font are replaced.
 */
export async function rename(input, family) {
  const sfnt = await fontverter.convert(input, 'sfnt');
  const postscript = family.replace(/\s+/g, '');
  const names = { 1: family, 3: `${postscript}: modified subset`, 4: family, 6: `${postscript}-Regular`, 16: family };
  const list = tables(sfnt).map((t) =>
    t.tag === NAME ? { tag: t.tag, data: nameTable(records(t.data).map((r) => ({ ...r, text: names[r.id] ?? r.text }))) } : t,
  );
  return Buffer.from(await fontverter.convert(rebuild(sfnt, list), 'woff2'));
}
