// Close-up of the settled pile, the sweep and reduced motion. Run against a preview on 4312.
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const out = '/tmp/claude-0/s/617202605041/scratchpad/shots/smash';
const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
for (const motion of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, reducedMotion: motion });
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.goto('http://localhost:4312/smash/?lang=en&seed=11&manual');
  await page.waitForSelector('html[data-ready]');
  await page.waitForTimeout(300);
  const run = (ms) => page.evaluate((ms) => { for (let left = ms; left > 0; left -= 1000 / 60) window.smashStage.tick(Math.min(left, 1000 / 60)); }, ms);
  const shot = async (name) => { await page.waitForTimeout(250); await page.screenshot({ path: `${out}/${name}.png`, scale: 'device' }); };
  await run(500);
  await page.evaluate(() => window.smashStage.press());
  await run(700);
  await page.evaluate(() => window.smashStage.release());
  if (motion === 'reduce') {
    await run(250);
    await shot('reduced-falling');
    await run(2500);
    await shot('reduced-settled');
  } else {
    await run(2800);
    await shot('pile');
    await page.evaluate(() => window.smashStage.sweep());
    await run(300);
    await shot('sweep');
    await run(450);
    await shot('arriving');
  }
  await page.close();
}
await browser.close();
