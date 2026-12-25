// Renders the sounds of Smash or Pass the Bomb offline and measures them, to catch silence, clipping and blows
// a phone cannot play. "phone" is the level left above 300 Hz, which is about what a phone's speaker gives.
// Run: node scripts/sound.mjs smash|bomb [folder]   (with a folder, also writes .wav files to listen to)
// Starts its own dev server on 4313.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const [game, folder] = process.argv.slice(2);
if (game !== 'smash' && game !== 'bomb') throw new Error('which game: smash or bomb?');
const server = await createServer({ server: { port: 4313, strictPort: true }, logLevel: 'error' });
await server.listen();
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const page = await browser.newPage();
await page.goto('http://localhost:4313/');
const result = await page.evaluate(async (game) => {
  const s = game === 'smash' && (await import('/games/smash/src/sounds.ts'));
  const RATE = 44100;
  const db = (v) => +(20 * Math.log10(v || 1e-6)).toFixed(1);
  const loudest = (data, seconds) => {
    // the strongest stretch of that length
    const size = Math.round(seconds * RATE);
    let sum = 0;
    let best = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i] ** 2 - (i >= size ? data[i - size] ** 2 : 0);
      best = Math.max(best, sum);
    }
    return db(Math.sqrt(best / size));
  };
  const render = async (recipe, small) => {
    const ctx = new OfflineAudioContext(1, RATE * (game === 'bomb' ? 9 : 3), RATE);
    const out = ctx.createGain();
    out.gain.value = 0.7;
    let end = out;
    if (small) for (let i = 0; i < 2; i++) end = end.connect(new BiquadFilterNode(ctx, { type: 'highpass', frequency: 300 }));
    end.connect(ctx.destination);
    await recipe(ctx, out);
    return (await ctx.startRendering()).getChannelData(0);
  };
  const measure = async (recipe) => {
    const data = await render(recipe);
    const small = await render(recipe, true);
    let peak = 0;
    let last = 0;
    data.forEach((v, i) => {
      peak = Math.max(peak, Math.abs(v));
      if (Math.abs(v) > 0.004) last = i;
    });
    return { peak: +peak.toFixed(2), seconds: +(last / RATE).toFixed(2), 'phone 50 ms': loudest(small, 0.05), 'phone 0.5 s': loudest(small, 0.5), wav: Array.from(data, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) };
  };
  // the Bomb's sounds open their own context: they are handed the one being recorded
  let version = 0;
  const own = (play) => async (ctx, out) => {
    out.gain.value = 1;
    window.AudioContext = function () {
      return new Proxy(ctx, {
        get: (target, key) => (key === 'destination' ? out : typeof target[key] === 'function' ? target[key].bind(target) : target[key]),
      });
    };
    const m = await import(`/games/bomb/src/sounds.ts?v=${version++}`);
    m.sound.unlock();
    play(m);
  };
  const all =
    game === 'bomb'
      ? { bang: own((m) => m.bang()), fuse: own((m) => m.fuse(8000)), relief: own((m) => m.relief()) }
      : {
          'bottle, hammer': (c, o) => void s.boom(c, o, { kind: 'bottle', tool: 'hammer', power: 1, speed: 1 }),
          'bottle, soft tap': (c, o) => void s.boom(c, o, { kind: 'bottle', tool: 'hammer', power: 0.3, speed: 1 }),
          'tv, stamp': (c, o) => void s.boom(c, o, { kind: 'tv', tool: 'stamp', power: 1, speed: 1 }),
          'clock, hammer': (c, o) => void s.boom(c, o, { kind: 'clock', tool: 'hammer', power: 1, speed: 1 }),
          clink: (c, o) => s.clink(c, o, 600),
          swish: s.swish,
          strain: (c, o) => void s.strain(c, o),
          whoosh: s.whoosh,
        };
  const out = {};
  for (const [name, recipe] of Object.entries(all)) out[name] = await measure(recipe);
  return out;
}, game);
for (const [name, { wav, ...numbers }] of Object.entries(result)) {
  console.log(name.padEnd(18), JSON.stringify(numbers));
  if (!folder) continue;
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + wav.length * 2, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(44100, 24);
  head.writeUInt32LE(88200, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(wav.length * 2, 40);
  await writeFile(`${folder}/${name.replace(/\W+/g, '-')}.wav`, Buffer.concat([head, Buffer.from(Int16Array.from(wav).buffer)]));
}
await browser.close();
await server.close();
