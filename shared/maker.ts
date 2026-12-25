/** Who made the games, and the one line that says so at the foot of every page. Each game styles its own. */
import type { Lang } from './i18n';

export const MAKER = { name: 'mmi404', url: 'https://www.mmi404.com/' };

export const makerText: Record<Lang, string> = {
  en: `Made by ${MAKER.name} · Want one for your brand?`,
  bn: `তৈরি: ${MAKER.name} · আপনার ব্র্যান্ডের জন্যও একটা চান?`,
};

/** Fills <a class="maker">. It opens beside the game, so nobody loses their place. */
export function showMaker(lang: Lang, link = document.querySelector<HTMLAnchorElement>('a.maker')): void {
  if (!link) return;
  link.href = MAKER.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = makerText[lang];
}
