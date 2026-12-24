/** The bumper plate: the slogan until there is something to count, then a painted odometer. */
import type { Lang } from '../../../shared/i18n';
import type { Category } from './counters';
import { NOUNS, strings } from './strings';
import type { Tallies } from './world';

export interface Reading {
  top: string;
  /** words before the number */
  lead?: string;
  /** the number on the wheels, if there is one */
  n?: number;
  suffix?: string;
  noun: string;
}

const ordinal = (n: number) =>
  n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');

/** Small totals are told as a place in the queue; big ones as a count. */
const SMALL = 10;

/** What the plate says; nothing means the slogan stays. */
export function reading(lang: Lang, { mine, world }: Tallies, category?: Category): Reading | undefined {
  const t = strings[lang];
  const nouns = NOUNS[lang][category ?? 'all'];
  const noun = (n: number) => nouns[n === 1 ? 0 : 1];
  if (world === undefined) return mine ? { top: t.youTop, n: mine, noun: noun(mine) } : undefined;
  if (world === 0) return { top: t.beFirst, noun: t.firstTail };
  if (mine && world <= SMALL) {
    const thing = nouns[0].replace(/^./, (c) => c.toUpperCase());
    return { top: t.smashed.replace('{noun}', thing), lead: t.youAre, n: world, suffix: lang === 'en' ? ordinal(world) : '', noun: t.youAreTail };
  }
  return { top: world <= SMALL ? t.soFar : t.worldTop, n: world, noun: noun(world) };
}

export function showPlate(plate: HTMLElement, lang: Lang, said: Reading | undefined): void {
  const slogan = plate.querySelector<HTMLElement>('.slogan')!;
  const world = plate.querySelector<HTMLElement>('.world')!;
  slogan.hidden = !!said;
  world.hidden = !said;
  if (!said) return;
  const el = (name: string) => world.querySelector<HTMLElement>(name)!;
  el('.w-top').textContent = said.top;
  el('.w-lead').textContent = said.lead ?? '';
  el('.w-noun').textContent = said.noun;
  const big = el('.w-big');
  const digits = said.n === undefined ? '' : said.n.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US');
  const key = `${digits}${said.suffix ?? ''}`;
  el('.w-said').textContent = key;
  if (big.dataset.key !== key) {
    // only the wheels that changed turn over
    const before = [...(big.dataset.key ?? '')].reverse();
    big.replaceChildren(
      ...[...digits].map((c, i) => {
        const wheel = document.createElement(c === ',' ? 'i' : 'b');
        wheel.textContent = c;
        if (before[digits.length - 1 - i] !== c) wheel.className = 'turn';
        return wheel;
      }),
      said.suffix ?? '',
    );
    big.dataset.key = key;
  }
  // a long line is narrowed to fit the plate
  const line = el('.w-line');
  line.style.transform = '';
  const over = line.scrollWidth / line.clientWidth;
  if (over > 1) line.style.transform = `scaleX(${(1 / over).toFixed(3)})`;
}
