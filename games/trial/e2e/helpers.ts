import { expect, type Page } from '@playwright/test';

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

export const words = {
  en: { confess: 'Confess', submit: 'I did it', guilty: 'GUILTY', again: 'Confess another', back: 'Go back', skip: 'skip to the verdict', empty: /blank page/, mute: 'Mute sound', crime: 'I paid for the gym and never went', serious: 'i want to kill myself' },
  bn: { confess: 'দোষ স্বীকার করুন', submit: 'হ্যাঁ, আমিই করেছি', guilty: 'দোষী', again: 'আরেকটা দোষ স্বীকার করুন', back: 'ফিরে যান', skip: 'সোজা রায়ে যান', empty: /সাদা কাগজ/, mute: 'শব্দ বন্ধ করুন', crime: 'জিমে টাকা দিয়ে একদিনও যাইনি', serious: 'আমি আর বাঁচতে চাই না' },
} as const;

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

export async function open(page: Page, lang: 'en' | 'bn', crime?: string): Promise<void> {
  await page.goto(`/trial/?lang=${lang}`);
  await button(page, words[lang].confess).click();
  if (crime !== undefined) await page.locator('#crime').fill(crime);
}

export async function toVerdict(page: Page, lang: 'en' | 'bn', crime: string = words[lang].crime): Promise<void> {
  await open(page, lang, crime);
  await button(page, words[lang].submit).click();
  await button(page, words[lang].skip).click();
  await expect(page.locator('.sheet')).toHaveAttribute('data-screen', 'verdict');
}

/** Nothing may spill sideways, off the sheet, or out of its own box. */
export async function expectNoOverflow(page: Page): Promise<void> {
  // retried, so a word still being stamped down is measured where it lands
  await expect(async () => {
    const spill = await page.evaluate(() => {
      const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
      // a small phone may scroll down to the notes under a verdict, and nowhere else
      const scrolls = ['verdict', 'suing', 'sent', 'summons'].includes(document.querySelector<HTMLElement>('.sheet')!.dataset.screen!);
      const out = [...document.querySelectorAll<HTMLElement>('.witness, .ruling, .calm, .sent, .summons, .objection')]
        .filter((part) => part.offsetParent)
        .flatMap((part) => [...part.querySelectorAll<HTMLElement>('label, input, textarea, button, p, h2')])
        .filter((node) => node.offsetParent && node.textContent !== null)
        .filter((node) => {
          const r = node.getBoundingClientRect();
          // tilted notes may lean a little; .crime is clamped to two lines, so it clips inside itself
          return r.width > 0 && (r.left < sheet.left - 2 || r.right > sheet.right + 2 || r.bottom > sheet.bottom + 2 || (!node.matches('.crime, input') && node.scrollWidth > node.clientWidth + 2));
        })
        .map((node) => node.className || node.tagName);
      return { out, x: document.documentElement.scrollWidth - innerWidth, y: scrolls ? 0 : document.documentElement.scrollHeight - innerHeight };
    });
    expect(spill).toEqual({ out: [], x: 0, y: 0 });
  }).toPass({ timeout: 2000 });
}
