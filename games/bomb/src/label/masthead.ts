/** The brand name, the biggest thing on the label, on two lines. In English the upper line arches;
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
  const [ink, shadow] = label.scheme === 'black' ? ['black', 'red'] : ['red', 'black'];
  // the second line takes the other ink on a "twin" label
  const second = label.scheme === 'twin' ? [shadow, ink] : [ink, shadow];
  const [upper, lower] = twoLines(lang === 'en' ? en.toUpperCase() : bn);
  const mark = lang === 'en' ? 'BRAND' : 'মার্কা';
  const plates = (inks: string[], text: (dx: number, dy: number, attrs: string) => string) =>
    text(3.5, 3.5, `class="name under" fill="var(--${inks[1]})"`) + text(0, 0, `class="name over" fill="var(--${inks[0]})"`);
  const top = plates([ink!, shadow!], (dx, dy, attrs) =>
    lang === 'en'
      ? `<text ${attrs} transform="translate(${dx} ${dy})"><textPath href="#arch" startOffset="50%">${upper}</textPath></text>`
      : `<text ${attrs} x="${WIDTH / 2 + dx}" y="${54 + dy}">${upper}</text>`,
  );
  const bottom = plates(second as string[], (dx, dy, attrs) => `<text ${attrs} x="${WIDTH / 2 + dx}" y="${119 + dy}">${lower}</text>`);
  const ribbon = 'M86 130H234L222 145L234 160H86L98 145Z';
  host.setAttribute('aria-label', brandName(label, lang));
  host.innerHTML = `<svg viewBox="0 0 ${WIDTH} 162" aria-hidden="true" focusable="false">
    <path id="arch" d="M6 72Q160 34 314 72" fill="none"/>
    ${top}${bottom}
    <path d="${ribbon}" fill="var(--${ink})"/>
    <path d="${ribbon}" fill="none" stroke="var(--black)" stroke-width="2" transform="translate(1.5 -1)"/>
    <text class="mark" x="160" y="146">${mark}</text>
    <g fill="var(--${shadow})">
      <path d="M22 145l8-10 8 10-8 10z M48 145l7-8 7 8-7 8z M298 145l-8-10-8 10 8 10z M272 145l-7-8-7 8 7 8z M66 145l5-5 5 5-5 5z M254 145l-5-5-5 5 5 5z"/>
    </g>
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
