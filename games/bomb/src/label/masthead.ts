/** The brand name, the biggest thing on the label, on two lines in one solid colour. In English the upper line arches;
    Bangla stays straight so that its head-line stays unbroken. A line that is too long is condensed
    to fit, as a label printer would. */
import type { Lang } from '../../../../shared/i18n';
import type { Label } from '../brand';

const WIDTH = 320;
const ROOM = 300;
/* letters riding the arch lean outwards at both ends, so the arched line gets less room */
const ARCH_ROOM = 286;

export function brandName(label: Label, lang: Lang): string {
  const [en, bn] = label.brand;
  return lang === 'en' ? `${en} Brand` : `${bn} মার্কা`;
}

/** Breaks a name between words so that the two lines are as even as possible. */
export function twoLines(name: string): [string, string] {
  const words = name.split(' ');
  let best: [string, string] = [name, ''];
  let longest = name.length;
  for (let i = 1; i < words.length; i++) {
    const lines: [string, string] = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const length = Math.max(lines[0].length, lines[1].length);
    if (length < longest) [best, longest] = [lines, length];
  }
  return best;
}

export function drawBrand(host: HTMLElement, label: Label, lang: Lang): void {
  const [en, bn] = label.brand;
  const [upper, lower] = twoLines(lang === 'en' ? en.toUpperCase() : bn);
  const middle = WIDTH / 2;
  const top =
    lang === 'en'
      ? `<text class="name"><textPath href="#arch" startOffset="50%">${upper}</textPath></text>`
      : `<text class="name" x="${middle}" y="54">${upper}</text>`;
  host.setAttribute('aria-label', brandName(label, lang));
  host.innerHTML = `<svg viewBox="0 0 ${WIDTH} 154" aria-hidden="true" focusable="false" fill="var(--${label.ink})">
    <path id="arch" d="M6 72Q160 34 314 72" fill="none"/>
    ${top}<text class="name" x="${middle}" y="119">${lower}</text>
    <text class="mark" x="${middle}" y="143">${lang === 'en' ? 'BRAND' : 'মার্কা'}</text>
  </svg>`;
  // condense only the lines that would not fit
  for (const text of host.querySelectorAll<SVGTextElement>('.name')) {
    const target = text.querySelector<SVGTextContentElement>('textPath') ?? text;
    const room = target === text ? ROOM : ARCH_ROOM;
    if (target.getComputedTextLength() > room) {
      target.setAttribute('textLength', String(room));
      target.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }
}
