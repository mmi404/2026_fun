// Frame times at 4x CPU throttle and 2x density, with parts of the page switched off to find the cost.
// Run against a preview on 4312: node scripts/smash-perf.mjs
import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const exe = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
const variants = {
  asIs: '',
  noGloss: '.gloss{display:none}',
  noBackdrop: '.backdrop{display:none}',
  noCrash: '.crash{display:none}',
  noGlass: '.glass{display:none}',
};
for (const [name, css] of Object.entries(variants)) {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4312/smash/?lang=en&seed=5');
  await page.waitForSelector('html[data-ready]');
  if (css) await page.addStyleTag({ content: css });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const ms = await page.evaluate(async () => {
    const hit = document.querySelector('.hit');
    hit.focus();
    const key = (type) => dispatchEvent(new KeyboardEvent(type, { key: ' ' }));
    const gaps = [];
    let last = 0;
    let on = true;
    const frame = (now) => {
      if (last && document.querySelector('.panel').dataset.state === 'falling') gaps.push(now - last);
      last = now;
      if (on) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const down = new KeyboardEvent('keydown', { key: ' ', bubbles: true });
    hit.dispatchEvent(down);
    await new Promise((r) => setTimeout(r, 900));
    hit.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true }));
    void key;
    await new Promise((r) => setTimeout(r, 2800));
    on = false;
    return gaps;
  });
  ms.sort((a, b) => a - b);
  console.log(name, 'median', ms[ms.length >> 1]?.toFixed(1), 'mean', (ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(1), 'p95', ms[Math.floor(ms.length * 0.95)]?.toFixed(1), 'frames', ms.length);
  await page.close();
}
await browser.close();

// The page's own work per frame (update and draw), independent of what else the machine is doing to vsync.
{
  const b = await chromium.launch(existsSync(exe) ? { executablePath: exe } : {});
  const page = await b.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 });
  await page.goto('http://localhost:4312/smash/?lang=en&seed=5&manual');
  await page.waitForSelector('html[data-ready]');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const work = await page.evaluate(() => {
    const stage = window.smashStage;
    const time = () => { const t = performance.now(); stage.tick(1000 / 60); return performance.now() - t; };
    stage.tick(500);
    stage.press();
    stage.tick(900);
    stage.release();
    const all = Array.from({ length: 170 }, time);
    const cut = Math.max(...all.slice(0, 3));
    all.sort((a, b) => a - b);
    return { median: all[85].toFixed(1), p95: all[161].toFixed(1), cutting: cut.toFixed(1) };
  });
  console.log('script work per frame at 4x, ms:', work);
  await b.close();
}
