/** The world line: a catalogue rule with a mark for every midnight, and where it has got to. */
import type { Lang } from '../../../shared/i18n';
import { countdownText, latestMidnight, type Midnight, nextMidnight, offsetText, passedCount, phaseAt } from './midnight/midnight';
import { localDigits } from './plates';
import { type Key, strings } from './strings';

export interface WorldState {
  now: number;
  list: Midnight[];
  /** The viewer's own midnight. */
  mine: number;
}

export interface WorldText {
  head: string;
  next: string;
  mine: string;
  share: string;
}

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');

export function worldText({ now, list, mine }: WorldState, lang: Lang): WorldText {
  const t = (key: Key) => strings[lang][key];
  /** Two places when they are short enough to sit on one line of a small phone, else one. */
  const places = (m: Midnight, count: number) => {
    const two = m[lang].slice(0, count).join(' · ');
    return two.length > 20 ? m[lang][0]! : two;
  };
  const zone = (m: Midnight) => `${t('utc')}${localDigits(offsetText(m.offset), lang)}`;
  const left = (at: number) => localDigits(countdownText(at - now, t('dayUnit')), lang);
  const phase = phaseAt(now, list);
  const latest = latestMidnight(now, list);
  const next = nextMidnight(now, list);
  const values = (m: Midnight, count = 2) => ({ place: places(m, count), zone: zone(m), time: left(m.at) });
  return {
    head:
      phase === 'before'
        ? fill(t('firstAt'), values(next!))
        : phase === 'running'
          ? fill(t('nowAt'), values(latest!))
          : t('allRound'),
    next:
      phase === 'before'
        ? fill(t('firstIn'), values(next!))
        : phase === 'running'
          ? fill(t('nextIn'), values(next!, 1))
          : fill(t('lastAt'), values(latest!, 1)),
    mine: mine > now ? fill(t('yoursIn'), { time: left(mine) }) : t('youAreIn'),
    share: fill(t('share'), {
      n: localDigits(passedCount(now, list), lang),
      total: localDigits(list.length, lang),
    }),
  };
}

const NS = 'http://www.w3.org/2000/svg';

function node(parent: Element, name: string, attrs: Record<string, string | number>, text?: string): void {
  const el = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (text) el.textContent = text;
  parent.append(el);
}

/** Time runs left to right: the first midnight at one end, the last at the other. */
export function drawRule(svg: SVGSVGElement, { now, list }: WorldState, lang: Lang): void {
  const width = Math.round(svg.getBoundingClientRect().width) || 300;
  const pad = 9;
  const first = list[0]!.at;
  const last = list.at(-1)!.at;
  const x = (at: number) => pad + ((Math.min(last, Math.max(first, at)) - first) / (last - first)) * (width - pad * 2);
  svg.setAttribute('viewBox', `0 0 ${width} 36`);
  svg.replaceChildren();
  node(svg, 'path', { class: 'rule', d: `M0 19H${width}` });
  node(svg, 'path', { class: 'thin', d: `M0 22H${width}` });
  for (const m of list) {
    const whole = m.offset % 60 === 0;
    node(svg, 'path', { class: 'thin', d: `M${x(m.at)} ${whole ? 11 : 15}V19` });
    node(svg, 'circle', { class: m.at <= now ? 'gone' : 'still', cx: x(m.at), cy: 25.5, r: 2.1 });
  }
  const dhaka = list.find((m) => m.zone === 'Asia/Dhaka')!;
  node(svg, 'path', { class: 'rule', d: `M${x(dhaka.at)} 7V19` });
  node(svg, 'text', { x: x(dhaka.at), y: 6, 'text-anchor': 'middle' }, strings[lang].dhaka);
  node(svg, 'text', { x: 0, y: 36 }, localDigits(offsetText(list[0]!.offset), lang));
  node(svg, 'text', { x: width, y: 36, 'text-anchor': 'end' }, localDigits(offsetText(list.at(-1)!.offset), lang));
  if (now >= first && now < last) {
    const at = x(now);
    node(svg, 'path', { class: 'here', d: `M${at} 19l-4.5-9h9z` });
  }
}
