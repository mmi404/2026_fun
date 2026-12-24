/** The night sky over the whole screen: a ground line, the shells as programmed, one caption line. */
import type { Lang } from '../../../../shared/i18n';
import type { Sound } from '../../../../shared/sound';
import type { Kept } from '../keep';
import { messages } from '../messages';
import { midnights, travelAt } from '../midnight/midnight';
import { ZONES } from '../midnight/zones';
import { drawMortar, drawSetting, type plateLayout } from '../plate';
import { PAPER } from '../palette';
import { seededRandom } from '../../../../shared/random';
import { PLATES } from '../plates';
import { DRAW_MAX, type FrozenSky, MESSAGES, midnightOf, SHELLS, ZONE_IDS } from '../server/rules';
import { crowdDpr, reflect, type Shell, Sky } from '../sky';
import { clearSprites, sprite, WHOLE } from '../sprites';
import { type Key, strings } from '../strings';
import { thump } from '../thump';
import { TIMES } from '../timeline';
import { type Cue, type Item, length, programme, type Size } from './programme';

export interface ShowOptions {
  sound: Sound;
  lang: () => Lang;
  still: () => boolean;
  /** The frozen list, or null if it cannot be had. */
  load: (zone: number) => Promise<FrozenSky | null>;
  order: () => Kept | null;
  /** The midnights that may be watched now, latest last. */
  watchable: () => number[];
  onClose: () => void;
  /** A pretend night: the shells are from the catalogue and the page says so. */
  rehearsal?: boolean;
  /** Offered at the end of the player's own sky. */
  onShare: () => void;
}

const list = midnights();
/** Zone id to where it stands in the list. */
const placeIndex = new Map(ZONE_IDS.map((id) => [id, list.findIndex((m) => m.zone === ZONES.find((z) => z.offset === id)!.zone)]));
export const placeOf = (zone: number, lang: Lang): string => list[placeIndex.get(zone)!]![lang][0]!;

/** The far bank behind the mortar, and a few strokes of river in front. */
export function drawBank(ctx: CanvasRenderingContext2D, place: ReturnType<typeof plateLayout>): void {
  const { width: w, height: h } = ctx.canvas;
  const { ground, unit: u } = place;
  drawSetting(ctx, { ...place, cx: -100 * u }, true);
  const rand = seededRandom(1877);
  // two ranges of low hills with pines, printed flat, the nearer one darker
  for (const [rise, ink, alpha] of [[34, PAPER, 0.09], [17, '#050b1c', 0.75]] as const) {
    ctx.fillStyle = ink;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    for (let x = 0; x <= w + 40 * u; x += 34 * u)
      ctx.quadraticCurveTo(x - 17 * u, ground - (0.35 + rand()) * rise * u, x, ground - rand() * rise * 0.6 * u);
    ctx.lineTo(w, ground);
    ctx.fill();
  }
  ctx.fillStyle = PAPER;
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 34; i++) {
    const depth = rand();
    ctx.fillRect(rand() * w, ground + (4 + depth * depth * (h - ground) / u) * u, (8 + 26 * rand()) * u, 0.7 * u);
  }
  ctx.globalAlpha = 1;
  drawMortar(ctx, place);
}

export const count = (n: number, lang: Lang): string => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(n);

interface Night {
  zone: number;
  data: FrozenSky | null;
  own: Item | null;
  cues: Cue[];
  travel: number;
  dpr: number;
}

export function createShow(options: ShowOptions) {
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(`.show ${selector}`)!;
  const root = document.querySelector<HTMLElement>('.show')!;
  const ground = $<HTMLCanvasElement>('canvas.show-ground');
  const air = $<HTMLCanvasElement>('canvas.show-air');
  const select = $<HTMLSelectElement>('select');

  let night: Night | null = null;
  let zone: number | null = null;
  let frame = 0;
  let last = 0;
  /** Seconds of the programme that have been seen. */
  let position = 0;
  let next = 0;
  let ready = 0;
  let named: Cue | null = null;
  let ended = false;
  let heard = -1;
  /** Guards against an answer for a sky that has since been closed. */
  let asked = 0;

  const sky = new Sky(air, {
    water: () => (night ? layout(night.dpr).ground : 0),
    still: options.still,
    now: () => position * 1000,
    onBurst: () => {
      if (position - heard < 0.35) return;
      heard = position;
      options.sound.play(thump(0.8, 0.9));
    },
  });

  const t = (key: Key, values: Record<string, string> = {}) =>
    strings[options.lang()][key].replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');

  /** Sizes of canvas pixels: the ground stands clear of the words below it. */
  function layout(dpr: number) {
    const w = air.width;
    const h = air.height;
    // your own sky ends with one more row of buttons, so its ground stands higher
    const foot = zone !== null && options.order()?.zone === zone ? 40 : 0;
    const horizon = h - (Math.max(118, (h / dpr) * 0.19) + foot) * dpr;
    return { cx: w / 2, cy: horizon / 2, r: 0, ground: horizon, unit: dpr * 1.3 };
  }

  function fit(dpr: number): void {
    const { width, height } = root.getBoundingClientRect();
    for (const canvas of [ground, air]) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = ground.getContext('2d')!;
    ctx.clearRect(0, 0, ground.width, ground.height);
    drawBank(ctx, layout(dpr));
  }

  function radius(size: Size, items: number): number {
    const dpr = night!.dpr;
    const w = air.width / dpr;
    const sky = layout(dpr).ground / dpr;
    const base = Math.min(w, sky * 0.66, 520);
    const share = { small: 0.15, middle: 0.2, large: items <= 3 ? 0.31 : 0.26, own: 0.4 }[size];
    return Math.round(base * share) * dpr;
  }

  function shellFor(cue: Cue): Shell {
    const { dpr, travel, cues } = night!;
    const floor = layout(dpr).ground;
    const r = radius(cue.size, cues.length);
    // never off the page, into the heading or through the ground
    const left = Math.min(r * 1.05, air.width / 2);
    const top = 104 * dpr + r;
    const bottom = Math.max(top, floor - r * 1.15 - 24 * dpr);
    const x = left + cue.x * (air.width - left * 2);
    const y = top + cue.y * (bottom - top);
    return {
      key: PLATES[cue.item.shell]!,
      x,
      y,
      r,
      fromX: air.width / 2 + (x - air.width / 2) * 0.12,
      fromY: floor - 22 * dpr,
      at: cue.at * 1000,
      travel,
    };
  }

  /** As the catalogue prints it: "No. 12. Dhaka." and under it what was said. */
  function caption(): void {
    const box = $('.show-line');
    if (!named || zone === null) return box.replaceChildren();
    const lang = options.lang();
    const { item } = named;
    const span = (name: string, text: string) => {
      const el = document.createElement('span');
      el.className = name;
      el.textContent = text;
      return el;
    };
    const number = item.number === null ? (item.own ? t('noLine') : '') : `${t('plateNo')} ${count(item.number, lang)}`;
    const who = [item.own && item.number !== null ? t('yourLine') : '', number, item.message < 0 ? '' : placeOf(zone, lang)];
    box.replaceChildren(
      span('who', who.filter(Boolean).join(' · ')),
      span('said', item.message < 0 ? strings[lang][SHELLS[item.shell]!] : messages[lang][MESSAGES[item.message]!]),
    );
  }

  function countLine(): string {
    if (!night) return t('waiting');
    if (options.rehearsal) return t('rehearsalCount');
    const { data, own } = night;
    const lang = options.lang();
    const mine = !!own && own.number !== null;
    if (!data) return t(own ? 'countLostMine' : 'countLost');
    const apart = own && !mine ? ` ${t('countApart')}` : '';
    if (!data.total) return own ? t('countLostMine') : t('countNone');
    const values = { n: count(data.total, lang), shown: count(data.draw.length, lang) };
    if (data.total > data.draw.length) return t(mine ? 'countSampleMine' : 'countSample', values) + apart;
    const one = data.total === 1;
    return t(mine ? (one ? 'countMineOne' : 'countMine') : one ? 'countOtherOne' : 'countOther', values) + apart;
  }

  function words(): void {
    if (zone === null) return;
    const lang = options.lang();
    root.setAttribute('aria-label', t('showLabel'));
    $('.show-title').textContent = t('showTitle', { place: placeOf(zone, lang) });
    $('.show-count').textContent = countLine();
    caption();
    $('.show-close').textContent = t('close');
    $('.again').textContent = t('again');
    const mine = options.order()?.zone === zone;
    $('.show-share').textContent = t('shareSky');
    $('.show-share').hidden = !mine;
    $('.another span').textContent = t('another');
    const zones = [...options.watchable()].reverse();
    select.replaceChildren(
      ...zones.map((z) => new Option(placeOf(z, lang), String(z), z === zone, z === zone)),
    );
    $('.another').hidden = zones.length < 2;
  }

  /** The drawn list, with the viewer's own firework in it if this is their sky. */
  function compose(at: number, data: FrozenSky | null): Night {
    const order = options.order();
    const own: Item | null =
      order && order.zone === at
        ? { number: order.number, shell: SHELLS.indexOf(order.shell), message: MESSAGES.indexOf(order.message), own: true }
        : null;
    const items: Item[] = (data?.draw ?? []).map(([number, shell, message]) =>
      // a rehearsal's shells have no numbers, because nobody ordered them
      options.rehearsal ? { number: null, shell, message, own: false } : { number, shell, message, own: number === own?.number },
    );
    if (own && !items.some((i) => i.own)) {
      // not among those drawn: it takes one place, so the sky still holds at most sixty
      if (items.length >= DRAW_MAX) items.pop();
      items.push(own);
    }
    if (!items.length) items.push({ number: null, shell: 0, message: -1, own: false });
    return {
      zone: at,
      data,
      own,
      cues: programme(items, at + 2000),
      travel: travelAt(midnightOf(at), list),
      dpr: crowdDpr(items.length, devicePixelRatio || 1),
    };
  }

  function launch(): void {
    const { cues } = night!;
    let launched = false;
    while (next < cues.length && cues[next]!.at <= position) {
      sky.launch(shellFor(cues[next]!));
      next++;
      launched = true;
    }
    // one print a frame, ahead of need
    ready = Math.max(ready, next);
    if (!launched && ready < cues.length) sky.prepare(shellFor(cues[ready++]!));
  }

  /** What is left on the page afterwards: their own shell, or the last one, as a still print. */
  function keepsake(): void {
    const { cues } = night!;
    const cue = cues.find((c) => c.item.own) ?? cues.at(-1)!;
    const shell = shellFor({ ...cue, size: 'own', x: 0.5, y: 0.42 });
    sky.clear();
    const image = sprite(shell.key, WHOLE, Math.round(shell.r), shell.travel, Math.max(1, shell.r / 55));
    const ctx = air.getContext('2d')!;
    ctx.drawImage(image, Math.round(shell.x - image.width / 2), Math.round(shell.y - image.height / 2));
    reflect(ctx, image, shell.x, shell.y, image.width, layout(night!.dpr).ground, 1);
    named = cue.item.message < 0 ? null : cue;
    caption();
  }

  function finish(): void {
    ended = true;
    keepsake();
    root.classList.add('ended');
    $('.show-end').hidden = false;
  }

  function tick(now: number): void {
    frame = 0;
    if (!night || ended) return;
    // a tab that slept resumes where it was, so nothing is skipped
    if (document.visibilityState === 'visible') position += Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    launch();
    let latest = named;
    for (const cue of night.cues) if (cue.named && cue.at + TIMES.rise <= position) latest = cue;
    // in a busy stretch the caption holds long enough to be read
    if (latest && latest !== named && (!named || named.item.own === false || position > named.at + 7)) {
      named = latest;
      caption();
    }
    root.dataset.at = String(Math.floor(position));
    if (position >= length(night.cues)) return finish();
    frame = requestAnimationFrame(tick);
  }

  function reset(): void {
    cancelAnimationFrame(frame);
    frame = 0;
    position = 0;
    next = 0;
    ready = 0;
    heard = -1;
    named = null;
    ended = false;
    root.classList.remove('ended');
    delete root.dataset.at;
    $('.show-end').hidden = true;
    sky.clear();
  }

  function run(): void {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  async function open(at: number, skip = 0): Promise<void> {
    const mine = ++asked;
    const opening = zone === null;
    zone = at;
    night = null;
    reset();
    root.hidden = false;
    document.documentElement.classList.add('showing');
    fit(Math.min(devicePixelRatio || 1, 2));
    words();
    if (opening) root.focus({ preventScroll: true });
    const data = await options.load(at);
    if (mine !== asked) return;
    night = compose(at, data);
    fit(night.dpr);
    position = skip;
    words();
    run();
  }

  function close(): void {
    asked++;
    zone = null;
    night = null;
    reset();
    clearSprites();
    root.hidden = true;
    document.documentElement.classList.remove('showing');
    options.onClose();
  }

  $('.show-close').addEventListener('click', close);
  $('.show-share').addEventListener('click', () => options.onShare());
  $('.again').addEventListener('click', () => {
    if (!night) return;
    options.sound.unlock();
    reset();
    words();
    run();
  });
  select.addEventListener('change', () => void open(Number(select.value)));
  // with the picture open over the sky, Escape shuts the picture only
  const covered = () => !document.querySelector<HTMLElement>('.sheet')!.hidden;
  addEventListener('keydown', (e) => e.key === 'Escape' && zone !== null && !covered() && close());
  addEventListener('resize', () => {
    if (!night) return;
    const at = root.getBoundingClientRect();
    if (Math.round(at.width * night.dpr) === air.width && Math.abs(at.height * night.dpr - air.height) < 80 * night.dpr) return;
    fit(night.dpr);
    if (ended) keepsake();
  });

  return {
    open,
    close,
    words,
    get isOpen() {
      return zone !== null;
    },
  };
}
