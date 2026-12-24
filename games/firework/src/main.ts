import '@fontsource/noto-serif-bengali/bengali-500.css';
import '@fontsource/noto-serif-bengali/bengali-700.css';
import '@fontsource/shippori-mincho/latin-500.css';
import '@fontsource/shippori-mincho/latin-700.css';
import './style.css';
import { createI18n } from '../../../shared/i18n';
import { createSound } from '../../../shared/sound';
import { inkColor, inkCount } from './colour';
import { createClock, pretendStart, sampleFromHeaders } from './midnight/clock';
import { midnights, travelAt, viewerMidnight } from './midnight/midnight';
import { PAPER, INDIGO } from './palette';
import { paperTile } from './paper';
import { drawPlate, plateLayout } from './plate';
import { isNightHour, localDigits, PLATES, plateFromSearch, swipeStep, turnTo } from './plates';
import { design } from './shells/designs';
import { Sky } from './sky';
import { stress } from './stress';
import { isTestHost } from './testing';
import { thump } from './thump';
import { LIFE, STILL_LIFE } from './timeline';
import { drawRule, worldText } from './worldline';
import { type Key, strings } from './strings';

const $ = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T & HTMLElement>(selector)!;

const sound = createSound();
const picture = $('.picture');
const print = $<HTMLCanvasElement>('canvas.print');
const plate = $('.plate');

let index = plateFromSearch(location.search);
/** null: follow the clock. */
let chosenNight: boolean | null = null;
let night = false;

const pretend = isTestHost() ? pretendStart(location.search) : null;
// a phone within a few seconds of the server is left alone
const clock = createClock(pretend === null ? Date.now : () => pretend + performance.now(), 3000);
const now = () => clock.now();
const list = midnights();
const mine = viewerMidnight(Intl.DateTimeFormat().resolvedOptions().timeZone);
/** How far midnight has gone, 0..1. */
const travel = () => travelAt(now(), list);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dpr = () => Math.min(devicePixelRatio || 1, 2);

const i18n = createI18n<Key>(strings, () => render());

function fit(canvas: HTMLCanvasElement): void {
  const { width, height } = picture.getBoundingClientRect();
  canvas.width = Math.round(width * dpr());
  canvas.height = Math.round(height * dpr());
}

const skyCanvas = $<HTMLCanvasElement>('canvas.sky');
let again = 0;
const sky = new Sky(skyCanvas, {
  still: () => reduced.matches,
  onBurst: () => sound.play(thump(0.8)),
});

/** At night the plate's shell goes up again and again, with a breath between. */
function send(): void {
  clearTimeout(again);
  sky.clear();
  if (!night) return;
  const layout = plateLayout(skyCanvas.width, skyCanvas.height, dpr());
  sky.launch({
    key: PLATES[index]!,
    x: layout.cx,
    y: layout.cy,
    r: layout.r,
    fromX: layout.cx,
    fromY: layout.ground - 18 * layout.unit,
    at: performance.now(),
    travel: travel(),
  });
  again = window.setTimeout(send, ((reduced.matches ? STILL_LIFE : LIFE) + 0.7) * 1000);
}

function drawPicture(): void {
  fit(print);
  fit(skyCanvas);
  // the day print shows every ink: it is a catalogue
  drawPlate(print, design(PLATES[index]!), { dpr: dpr(), night, inkColor: (ink) => inkColor(ink, 1) });
  send();
}

function renderPlate(): void {
  const key = PLATES[index]!;
  const lang = i18n.lang;
  $('.number').textContent = `${i18n.t('plateNo')} ${localDigits(index + 1, lang)}`;
  $('.name').textContent = i18n.t(key);
  $('.desc').textContent = i18n.t(`${key}Note`);
  picture.setAttribute('aria-label', i18n.t(key));
  document.querySelectorAll<HTMLButtonElement>('.ticks button').forEach((b, i) => {
    b.textContent = localDigits(i + 1, lang);
    b.setAttribute('aria-label', `${i18n.t('plateNo')} ${localDigits(i + 1, lang)}: ${i18n.t(PLATES[i]!)}`);
    b.toggleAttribute('aria-current', i === index);
  });
  drawPicture();
}

const wantsNight = () => chosenNight ?? isNightHour(new Date(now()).getHours());

/** A line under the night sky saying why it is not yet in full colour. */
function renderInks(): void {
  const count = inkCount(travel());
  $('.inks').textContent = night && count < 4 ? i18n.t(count === 1 ? 'orangeOnly' : 'moreInks') : '';
}

function renderWorld(): void {
  renderInks();
  const state = { now: now(), list, mine };
  const text = worldText(state, i18n.lang);
  $('.world .head').textContent = text.head;
  $('.next-up').textContent = text.next;
  $('.mine').textContent = text.mine;
  $('.share').textContent = text.share;
  drawRule($<HTMLElement & SVGSVGElement>('.line'), state, i18n.lang);
}

/** Once a second, on the second. */
function tick(): void {
  if (wantsNight() !== night) render();
  else renderWorld();
  window.setTimeout(tick, 1000 - (now() % 1000) + 5);
}

/** Asks our own host what time it is, by way of the Date header on the page itself. */
async function syncClock(): Promise<void> {
  if (pretend !== null) return;
  try {
    const sent = Date.now();
    const response = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
    const sample = sampleFromHeaders(response.headers, sent, Date.now());
    if (sample && clock.addSample(sample)) render();
  } catch {
    /* offline: the phone's clock will have to do */
  }
}

function applyNight(): void {
  night = wantsNight();
  document.documentElement.classList.toggle('night', night);
  document.body.style.backgroundImage = `url(${tiles(night)})`;
  $<HTMLMetaElement>('meta[name="theme-color"]').content = night ? INDIGO : PAPER;
}

const tileCache: Partial<Record<'day' | 'night', string>> = {};
const tiles = (isNight: boolean) => (tileCache[isNight ? 'night' : 'day'] ??= paperTile(isNight));

function render(): void {
  applyNight();
  document.title = i18n.t('pageTitle');
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => (el.textContent = i18n.t(el.dataset.t as Key)));
  document
    .querySelectorAll<HTMLElement>('[data-label]')
    .forEach((el) => el.setAttribute('aria-label', i18n.t(el.dataset.label as Key)));
  $('.theme').textContent = i18n.t(night ? 'byDay' : 'byNight');
  $('.mute').setAttribute('aria-pressed', String(sound.muted));
  document
    .querySelectorAll<HTMLElement>('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === i18n.lang)));
  renderPlate();
  renderWorld();
}

function turn(to: number, direction: number): void {
  if (to === index) return;
  index = to;
  plate.classList.remove('from-left', 'from-right');
  void plate.offsetWidth;
  plate.classList.add(direction > 0 ? 'from-right' : 'from-left');
  renderPlate();
}
const step = (by: number) => turn(turnTo(index, by), by);

$('.ticks').append(
  ...PLATES.map((_, i) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => turn(i, i - index));
    item.append(button);
    return item;
  }),
);
$('.prev').addEventListener('click', () => step(-1));
$('.next').addEventListener('click', () => step(1));
addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});

addEventListener('pointerdown', () => sound.unlock(), { once: true });
addEventListener('keydown', () => sound.unlock(), { once: true });

let start: { x: number; y: number } | undefined;
plate.addEventListener('pointerdown', (e) => (start = { x: e.clientX, y: e.clientY }));
plate.addEventListener('pointercancel', () => (start = undefined));
plate.addEventListener('pointerup', (e) => {
  if (!start) return;
  const dx = e.clientX - start.x;
  const dy = e.clientY - start.y;
  start = undefined;
  const by = swipeStep(dx, dy);
  if (by) return step(by);
  // a tap on the sky sends the shell up again
  if (night && Math.hypot(dx, dy) < 8 && picture.contains(e.target as Node)) {
    sound.unlock();
    send();
  }
});

document
  .querySelectorAll<HTMLElement>('[data-lang]')
  .forEach((b) => b.addEventListener('click', () => i18n.set(b.dataset.lang === 'bn' ? 'bn' : 'en')));
$('.theme').addEventListener('click', () => {
  sound.unlock();
  chosenNight = !night;
  render();
});
$('.mute').addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  $('.mute').setAttribute('aria-pressed', String(sound.muted));
});

let size = '';
new ResizeObserver(([entry]) => {
  const next = `${Math.round(entry!.contentRect.width)}x${Math.round(entry!.contentRect.height)}`;
  if (next !== size) {
    size = next;
    drawPicture();
  }
}).observe(picture);

i18n.start();
tick();
void syncClock();
addEventListener('resize', renderWorld);

if (isTestHost()) {
  const many = Number(new URLSearchParams(location.search).get('sky'));
  if (many > 0) stress(Math.min(many, 200));
}
