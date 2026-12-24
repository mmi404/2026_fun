import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { BANK } from '../src/verdict/bank';
import { button, collectErrors, open, toVerdict, words } from './helpers';

const notes = {
  en: { share: 'Share the verdict', save: 'Save the picture', sentence: 'Sentence', guilty: 'GUILTY', caseNo: 'Case No.', invite: 'What did you do in 2026?' },
  bn: { share: 'রায়টা শেয়ার করুন', save: 'ছবিটা সেভ করুন', sentence: 'সাজা', guilty: 'দোষী', caseNo: 'মামলা নং', invite: '২০২৬ সালে আপনি কী করেছেন?' },
} as const;

type Mode = 'works' | 'cancel' | 'breaks' | 'missing';

/** Headless browsers have no share sheet, so stand one in (or make sure there is none). */
async function fakeShare(page: Page, mode: Mode): Promise<void> {
  await page.addInitScript((mode) => {
    const log = { calls: [] as { name: string; type: string; size: number; inTap: boolean }[], downloads: 0 };
    Object.assign(window, { shareLog: log });
    // true only while the tap itself is being handled: any await before share() would miss it
    let inTap = false;
    addEventListener('click', () => (inTap = true), true);
    addEventListener('click', () => (inTap = false));
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.download) log.downloads++;
      click.call(this);
    };
    const share = async ({ files }: ShareData) => {
      const file = files![0]!;
      log.calls.push({ name: file.name, type: file.type, size: file.size, inTap });
      if (mode !== 'works') throw new DOMException('no', mode === 'cancel' ? 'AbortError' : 'NotAllowedError');
    };
    const missing = mode === 'missing';
    Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: missing ? undefined : share });
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: missing ? undefined : () => true });
  }, mode);
}

const log = (page: Page) =>
  page.evaluate(() => (window as unknown as { shareLog: { calls: { name: string; type: string; size: number; inTap: boolean }[]; downloads: number } }).shareLog);

const pictured = (page: Page) => expect(page.locator('.sheet')).toHaveClass(/pictured/);

/** Saves the picture and reads back what a phone would get. */
async function saved(page: Page, lang: 'en' | 'bn') {
  await pictured(page);
  const [download] = await Promise.all([page.waitForEvent('download'), button(page, notes[lang].save).click()]);
  const bytes = readFileSync(await download.path());
  const size = await page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(data)).blob());
    return [image.width, image.height];
  }, `data:image/jpeg;base64,${bytes.toString('base64')}`);
  return { name: download.suggestedFilename(), bytes, size };
}

for (const lang of ['en', 'bn'] as const) {
  test(`${lang}: a 1080x1920 picture, shared from inside the tap`, async ({ page }) => {
    const errors = collectErrors(page);
    await fakeShare(page, 'works');
    await toVerdict(page, lang);
    const file = await saved(page, lang);
    expect(file.name).toBe('2026-on-trial.jpg');
    expect(file.size).toEqual([1080, 1920]);
    expect(file.bytes.length).toBeLessThan(1024 * 1024);
    await button(page, notes[lang].share).click();
    const { calls, downloads } = await log(page);
    expect(calls).toEqual([{ name: '2026-on-trial.jpg', type: 'image/jpeg', size: file.bytes.length, inTap: true }]);
    expect(downloads).toBe(1); // only the one asked for
    expect(errors).toEqual([]);
  });
}

test('closing the share sheet is silent; a failing one saves instead', async ({ page, context }) => {
  const errors = collectErrors(page);
  await fakeShare(page, 'cancel');
  await toVerdict(page, 'en');
  await pictured(page);
  await button(page, notes.en.share).click();
  await page.waitForTimeout(200);
  expect((await log(page)).downloads).toBe(0);
  await expect(page.locator('.quip')).not.toHaveClass(/on/);
  expect(errors).toEqual([]);

  const other = await context.newPage();
  await fakeShare(other, 'breaks');
  await toVerdict(other, 'en');
  await pictured(other);
  await button(other, notes.en.share).click();
  await expect.poll(async () => (await log(other)).downloads).toBe(1);
});

test('where files cannot be shared there is one note, and it saves', async ({ page }) => {
  await fakeShare(page, 'missing');
  await toVerdict(page, 'en');
  const file = await saved(page, 'en');
  expect(file.size).toEqual([1080, 1920]);
  await expect(button(page, notes.en.share)).toBeHidden();
});

test('switching language draws a new picture', async ({ page }) => {
  await toVerdict(page, 'en');
  const before = await saved(page, 'en');
  await button(page, 'বাংলা').click();
  const after = await saved(page, 'bn');
  expect(after.bytes.equals(before.bytes)).toBe(false);
});

test('something serious is never offered for sharing', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => /\/card/.test(r.url()) && asked.push(r.url()));
  await fakeShare(page, 'works');
  await open(page, 'en', words.en.serious);
  await button(page, words.en.submit).click();
  await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'serious');
  await page.waitForTimeout(400);
  await expect(button(page, notes.en.share)).toBeHidden();
  await expect(button(page, notes.en.save)).toBeHidden();
  expect(asked).toEqual([]);
});

test('without the drawing there is still a picture, and the drawing is not in the first load', async ({ page }) => {
  let wanted = 0;
  await page.route('**/card-art*', (route) => {
    wanted++;
    return route.fulfill({ status: 404 });
  });
  await page.goto('/trial/?lang=bn', { waitUntil: 'networkidle' });
  expect(wanted).toBe(0);
  await toVerdict(page, 'bn');
  expect((await saved(page, 'bn')).size).toEqual([1080, 1920]);
  expect(wanted).toBeGreaterThan(0);
});

test('every verdict, with any confession, is laid out whole inside the safe area', async ({ page }) => {
  await toVerdict(page, 'en');
  const layout = ts.transpileModule(readFileSync(new URL('../src/card/layout.ts', import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const cases = (['en', 'bn'] as const).flatMap((lang) => {
    const prose = lang === 'en' ? 'I kept saying I would start on Monday and then Monday came and I moved it to the next one again and again all year long without any shame at all' : 'সারা বছর প্রতিদিন রাতে ভেবেছি কাল থেকে সকালে উঠব, তারপর আবার ফোন হাতে নিয়ে ভোর করে দিয়েছি এবং দুপুরে উঠে বলেছি আজ শরীরটা ভালো নেই ভাই';
    const unbroken = lang === 'en' ? 'W'.repeat(140) : 'ক্ষ্মৌ'.repeat(30).slice(0, 140);
    const confessions = [words[lang].crime, prose.slice(0, 140), unbroken, '😴📱🍕'.repeat(30).slice(0, 140)];
    const n = notes[lang];
    return Object.values(BANK).flatMap((list) =>
      list.flatMap((verdict) => {
        const [chargeTitle, remark, sentence] = verdict[lang];
        return [...confessions, confessions[0]!, confessions[1]!].map((confession, i) => ({
          lang,
          ...(i >= confessions.length && { suedBy: lang === 'en' ? 'sued by a concerned friend' : 'একজন চিন্তিত বন্ধু মামলা করেছে' }),
          guilty: n.guilty,
          confession,
          sentenceLabel: n.sentence,
          sentence,
          remark,
          chargeTitle,
          caseNumber: `${n.caseNo} 2026/8888`,
          invite: n.invite,
          address: 'a-rather-long-name-for-the-site.example.workers.dev/trial',
        }));
      }),
    );
  });
  expect(cases.length).toBe(88 * 2 * 6);

  const bad = await page.evaluate(
    async ([code, all]) => {
      const { layoutCard } = await import(`data:text/javascript;charset=utf-8,${encodeURIComponent(code)}`);
      const sample = JSON.stringify(all);
      await Promise.all(['40px "Trial Verdict"', '40px "Reenie Beanie"', '400 40px Atma', '700 40px Atma', '40px "Tiro Bangla"'].map((f) => document.fonts.load(f, sample)));
      const ctx = document.createElement('canvas').getContext('2d')!;
      const measure = (text: string, font: string) => ((ctx.font = font), ctx.measureText(text).width);
      const bare = (text: string) => text.replace(/\s/g, '');
      type Box = { role: string; lines: string[]; font: string; size: number; x: number; y: number; w: number; h: number };
      const faults: string[] = [];
      for (const content of all) {
        const blocks: Box[] = layoutCard(content, measure);
        const fault = (why: string) => faults.length < 12 && faults.push(`${content.lang} ${content.chargeTitle} / ${content.confession.slice(0, 12)}: ${why}`);
        const wanted: Record<string, string> = { ...content, confession: `${'suedBy' in content ? `${content.suedBy}: ` : ''}“${content.confession}”`, label: content.sentenceLabel, charge: `${content.chargeTitle} · ${content.caseNumber}` };
        for (const role of ['guilty', 'confession', 'sentence', 'charge', 'invite', 'address']) {
          if (!blocks.some((b) => b.role === role)) fault(`no ${role}`);
        }
        blocks.forEach((b, i) => {
          if (bare(b.lines.join('')) !== bare(wanted[b.role]!)) fault(`${b.role} is cut`);
          if (b.lines.some((line) => measure(line, b.font) > b.w + 0.5)) fault(`${b.role} is too wide`);
          if (b.x < 60 || b.x + b.w > 1020 || b.y < 250 || b.y + b.h > 1670) fault(`${b.role} leaves the safe area (${Math.round(b.y)}+${b.h})`);
          if (['confession', 'remark', 'sentence'].includes(b.role) && b.size < 40) fault(`${b.role} below 40px`);
          const above = blocks[i - 1];
          if (above && b.y < above.y + above.h - 1) fault(`${b.role} overlaps ${above.role} by ${Math.round(above.y + above.h - b.y)}`);
        });
      }
      return faults;
    },
    [layout, cases] as const,
  );
  expect(bad).toEqual([]);
});
