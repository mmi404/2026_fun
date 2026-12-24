import { test } from '@playwright/test';
const dir = '/tmp/claude-0/s/617202605041/scratchpad/shots/firework6';
for (const [w,h] of [[360,740],[320,568]]) test(`base ${w}`, async ({ page }) => {
  await page.setViewportSize({width:w!,height:h!});
  await page.addInitScript(() => localStorage.setItem('fun2026.firework.order', JSON.stringify({shell:'willow',message:'sleep',zone:360,number:2481})));
  await page.goto('/firework/?lang=bn&now=2026-12-30T14:00:00Z');
  await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(800);
  await page.screenshot({path:`${dir}/before-yours-${w}.png`});
});
