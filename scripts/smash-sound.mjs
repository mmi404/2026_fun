// Renders each sound offline and prints its peak and length, to catch silence, clipping or errors.
// Starts its own dev server on 4313.
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 4313, strictPort: true }, logLevel: 'error' });
await server.listen();
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const page = await browser.newPage();
await page.goto('http://localhost:4313/');
const result = await page.evaluate(async () => {
  const sounds = await import('/games/smash/src/sounds.ts');
  const render = async (recipe) => {
    const ctx = new OfflineAudioContext(1, 44100 * 1.5, 44100);
    const out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.destination);
    recipe(ctx, out);
    const data = (await ctx.startRendering()).getChannelData(0);
    let peak = 0;
    let end = 0;
    let clipped = 0;
    data.forEach((v, i) => {
      peak = Math.max(peak, Math.abs(v));
      if (Math.abs(v) > 1) clipped++;
      if (Math.abs(v) > 0.004) end = i;
    });
    return { peak: +peak.toFixed(2), seconds: +(end / 44100).toFixed(2), clipped };
  };
  return {
    soft: await render((c, o) => sounds.breakGlass(c, o, 0.3)),
    hard: await render((c, o) => sounds.breakGlass(c, o, 1)),
    clink: await render((c, o) => sounds.clink(c, o, 600)),
    swish: await render((c, o) => sounds.swish(c, o)),
    strain: await render((c, o) => void sounds.strain(c, o)),
  };
});
console.log(result);
await browser.close();
await server.close();
