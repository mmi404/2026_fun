import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import { encode } from '../src/sue/link';
import { button, collectErrors } from './helpers';
import { screenIs, sue, write } from './sue';

test('without a share sheet the message and link are copied, and it says so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'share', { value: undefined }));
  await page.goto('/trial/?lang=en');
  await button(page, sue.en.open).click();
  await write(page, 'Rafi $&', sue.en.charge);
  await button(page, sue.en.file).click();
  await button(page, sue.en.send).click();
  await expect(page.locator('.status')).toContainText('copied. Paste it to Rafi $&.');
  await expect(page.locator('.link')).toBeHidden();
  const [message, url] = (await page.evaluate(() => navigator.clipboard.readText())).split('\n');
  expect(message).toContain('Rafi $&');
  expect(url).toMatch(/#s=[\w-]+z$/);
});

test('with no share and no clipboard the link is there to select, never to click', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', { value: undefined });
    Object.defineProperty(Navigator.prototype, 'clipboard', { value: undefined });
  });
  await page.goto('/trial/?lang=bn');
  await button(page, sue.bn.open).click();
  await write(page, sue.bn.b, sue.bn.charge);
  await button(page, sue.bn.file).click();
  await button(page, sue.bn.send).click();
  const box = page.locator('.link');
  await expect(box).toHaveValue(/\/trial\/#s=[\w-]+z$/);
  expect(await box.evaluate((e: HTMLTextAreaElement) => [e.readOnly, e.selectionStart, e.selectionEnd === e.value.length])).toEqual([true, 0, true]);
  expect(await page.locator('.sent a').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('a failing share sheet copies instead; closing it does nothing', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', {
      value: async () => {
        const name = (window as unknown as { fail?: string }).fail ?? 'AbortError';
        throw new DOMException('no', name);
      },
    });
  });
  await page.goto('/trial/?lang=en');
  await button(page, sue.en.open).click();
  await write(page, 'Rafi', sue.en.charge);
  await button(page, sue.en.file).click();
  await button(page, sue.en.send).click();
  await page.waitForTimeout(200);
  await expect(page.locator('.status')).toBeEmpty();
  await page.evaluate(() => Object.assign(window, { fail: 'NotAllowedError' }));
  await button(page, sue.en.send).click();
  await expect(page.locator('.status')).toContainText('copied');
});

test('hostile text in a link stays text; a serious link shows only the opening page', async ({ page }) => {
  const errors = collectErrors(page);
  const attack = '<img src=x onerror="window.hit=1"> https://bad.example';
  await page.goto(`/trial/?lang=en${encode({ lang: 'en', friend: '<b>Rafi</b>', from: '<script>x</script>', charge: attack, id: 'other-1', depth: 0 })}`);
  await screenIs(page, 'summons');
  await expect(page.locator('.deed-text')).toHaveText(attack);
  expect(await page.evaluate(() => [document.querySelectorAll('.summons :is(img, script, b, a)').length, 'hit' in window])).toEqual([0, false]);

  // the same tab, a new fragment
  const heavy = encode({ lang: 'en', friend: 'Rafi', from: '', charge: 'you should kill yourself', id: 'other-1', depth: 0 });
  await page.evaluate((hash) => (location.hash = hash), heavy);
  await screenIs(page, 'start');
  await expect(page.locator('.quip')).not.toHaveClass(/on/);
  await expect(page.locator('body')).not.toContainText('kill yourself');
  expect(await page.evaluate(() => location.hash)).toBe('');
  expect(errors).toEqual([]);
});

test('a saved language wins over the link; the summons is a light first load', async ({ page }) => {
  const link = encode({ lang: 'bn', friend: sue.bn.b, from: sue.bn.a, charge: sue.bn.charge, id: 'money-1', depth: 0 });
  const bodies: Promise<number>[] = [];
  page.on('response', (r) => r.status() === 200 && bodies.push(r.body().then((b) => (r.url().endsWith('.woff2') ? b.length : gzipSync(b).length)).catch(() => 0)));
  await page.goto(`/trial/${link}`, { waitUntil: 'networkidle' });
  await screenIs(page, 'summons');
  await page.evaluate(() => document.fonts.ready);
  const total = (await Promise.all(bodies)).reduce((a, b) => a + b, 0);
  console.log(`bn summons first load ${(total / 1024).toFixed(1)} KB`);
  expect(total).toBeLessThan(300 * 1024);
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');

  // following a link saves nothing; a tap on the switch does
  await page.goto('about:blank');
  await page.goto('/trial/?lang=en');
  await button(page, 'বাংলা').click();
  await button(page, 'EN').click();
  await page.goto('about:blank');
  await page.goto(`/trial/${link}`);
  await screenIs(page, 'summons');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the lazy suing code is not fetched by someone who never sues', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => /\/sue-/.test(r.url()) && asked.push(r.url()));
  await page.goto('/trial/?lang=en', { waitUntil: 'networkidle' });
  expect(asked).toEqual([]);
});
