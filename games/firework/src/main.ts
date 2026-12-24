import '@fontsource/noto-serif-bengali/bengali-500.css';
import '@fontsource/noto-serif-bengali/bengali-700.css';
import '@fontsource/shippori-mincho/latin-500.css';
import '@fontsource/shippori-mincho/latin-700.css';
import './style.css';
import { createI18n } from '../../../shared/i18n';
import { createSound } from '../../../shared/sound';
import { siteAddress, siteUrl } from '../../../shared/site';
import type { Card } from './card/card';
import { inkColor, inkCount } from './colour';
import { type Kept, keepOrder, keepSky, keptOrder, keptSky, playerToken, rehearse } from './keep';
import { download, googleLink, ics, type Reminder } from './remind';
import { messages } from './messages';
import { createClock, pretendStart, sampleFromHeaders } from './midnight/clock';
import { countdownText, midnights, NEW_YEAR, offsetText, travelAt, viewerMidnight } from './midnight/midnight';
import { askAt, fetchSky, sendOrder } from './net';
import { PAPER, INDIGO } from './palette';
import { paperTile } from './paper';
import { drawPlate, plateLayout } from './plate';
import { isNightHour, localDigits, PLATES, plateFromSearch, swipeStep, turnTo } from './plates';
import { design } from './shells/designs';
import { MESSAGES, type MessageId, midnightOf, nearestZone, openZone, type FrozenSky, ZONE_IDS } from './server/rules';
import { count, createShow, placeOf } from './show/view';
import { Sky } from './sky';
import { sprite, WHOLE } from './sprites';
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

const list = midnights();
/** The viewer's own midnight, and the nearest listed zone, which is all that is ever sent. */
const ownMidnight = viewerMidnight(Intl.DateTimeFormat().resolvedOptions().timeZone);
const home = nearestZone((NEW_YEAR - ownMidnight) / 60000);

/** #rehearsal plays a pretend midnight on this device alone: nothing is read, kept or sent. */
const rehearsal = location.hash === '#rehearsal';
if (rehearsal) rehearse();
document.documentElement.classList.toggle('rehearsal', rehearsal);
$('.mark').hidden = !rehearsal;
addEventListener('hashchange', () => (location.hash === '#rehearsal') !== rehearsal && location.reload());
const pretend = isTestHost() ? pretendStart(location.search) : null;
/** What the pretend clock read when the page started. */
let began = rehearsal ? midnightOf(home) - 90_000 : pretend;
// a phone within a few seconds of the server is left alone
const clock = createClock(began === null ? Date.now : () => began! + performance.now(), 3000);
const now = () => clock.now();
/** Whether the clock and the order book are the real ones. */
const real = began === null;
const SITE = siteUrl(typeof __SITE_URL__ === 'string' ? __SITE_URL__ : '');
/** True once the last midnight on earth has struck. */
const passed = () => now() >= midnightOf(ZONE_IDS.at(-1)!);

let order: Kept | null = keptOrder();
let view: 'book' | 'slip' | 'yours' = order ? 'yours' : 'book';
if (order) index = PLATES.indexOf(order.shell);
/** The number has just arrived from the server, so it is stamped on before the player's eyes. */
let fresh = false;
/** Said once, when the server answered with an order placed before. */
let already = false;
let chosenZone = home;
let chosenMessage: MessageId | null = null;
let sending = false;
/** The order desk turned the last order away for being full. */
let busy = false;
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
  if (!night || view === 'slip' || document.documentElement.classList.contains('showing')) return;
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

const fill = (key: Key, values: Record<string, string> = {}) =>
  i18n.t(key).replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '');
const left = (zone: number) => localDigits(countdownText(midnightOf(zone) - now(), i18n.t('dayUnit')), i18n.lang);
/** The midnights that have struck, first to last. */
const watchable = () => ZONE_IDS.filter((zone) => midnightOf(zone) <= now());
/** The sky the button offers: your own once it has struck, else the last one that did. */
const offered = () => {
  const mine = order?.zone ?? home;
  return midnightOf(mine) <= now() ? mine : (watchable().at(-1) ?? null);
};

/** The parts of the page that change with the clock as well as with the view. */
function renderCaption(): void {
  const lang = i18n.lang;
  const key = PLATES[index]!;
  const own = view === 'yours' ? order : null;
  // a countdown must not be read out every second
  $('.caption').setAttribute('aria-live', own ? 'off' : 'polite');
  const number = $('.plate .number');
  number.textContent = own
    ? `${i18n.t('stampNo')} ${own.number === null ? '—' : count(own.number, lang)}`
    : `${i18n.t('plateNo')} ${localDigits(index + 1, lang)}`;
  number.classList.toggle('stamped', !!own && own.number !== null);
  number.classList.toggle('fresh', !!own && fresh);
  $('h1').textContent = i18n.t(own ? 'yours' : 'title');
  $('.name').textContent = own ? messages[lang][own.message] : i18n.t(key);
  $('.name').classList.toggle('said', !!own);
  if (own) {
    const place = placeOf(own.zone, lang);
    const opens =
      midnightOf(own.zone) > now() ? fill('opensIn', { place, time: left(own.zone) }) : fill('opened', { place });
    $('.desc').textContent = `${i18n.t(key)} · ${opens}`;
  } else $('.desc').textContent = i18n.t(`${key}Note`);
  const what = $('.what');
  const waiting = !!own && midnightOf(own.zone) > now();
  what.hidden = !waiting && !passed();
  what.textContent = waiting
    ? i18n.t(rehearsal ? 'rehearsalNote' : already ? 'already' : own.number !== null ? 'whatNext' : busy ? 'busy' : 'unnumbered')
    : i18n.t('allPast');
  $('.remind').hidden = !waiting;
  if (own && waiting) $<HTMLAnchorElement>('.gcal').href = googleLink(reminder(own));
  const share = $('.share-card');
  share.hidden = !own;
  if (own) share.textContent = i18n.t(waiting ? 'sharePlate' : 'shareSky');

  const open = openZone(home, now()) !== null;
  const orderButton = $<HTMLButtonElement>('.order');
  orderButton.hidden = !!order || passed();
  orderButton.disabled = !open;
  orderButton.textContent = i18n.t(open ? 'order' : 'closed');
  const ticket = $('.ticket');
  ticket.hidden = !order;
  ticket.textContent = i18n.t(view === 'yours' ? 'leaf' : 'yours');
  const zone = offered();
  const watch = $('.watch');
  watch.hidden = zone === null;
  watch.classList.toggle('primary', passed());
  if (zone !== null)
    watch.textContent = passed()
      ? i18n.t('watchAll')
      : zone === (order?.zone ?? home)
        ? i18n.t('watchOwn')
        : fill('watchLast', { place: placeOf(zone, lang) });
}

function renderSlip(): void {
  const key = PLATES[index]!;
  const lang = i18n.lang;
  const t = now();
  $('.slip-no').textContent = `${i18n.t('stampNo')} ——`;
  $('.slip-name').textContent = i18n.t(key);
  $('.slip-chosen').textContent = chosenMessage ? messages[lang][chosenMessage] : '';
  const open = slipZone(t);
  const values: Record<string, string> =
    open === null ? {} : { place: placeOf(open, lang), from: placeOf(chosenZone, lang), time: left(open) };
  $('.slip-when').textContent = open === null ? i18n.t('closed') : fill(open === chosenZone ? 'opensAt' : 'opensRolled', values);
  $('.slip-when').classList.toggle('rolled', open !== null && open !== chosenZone);
  const send = $<HTMLButtonElement>('.slip-send');
  send.disabled = sending || open === null || !chosenMessage;
  send.textContent = i18n.t(sending ? 'sending' : 'place');
}

/** The midnight an order placed now would open at. A rehearsal's book never shuts early. */
const slipZone = (at: number) => (rehearsal ? chosenZone : openZone(chosenZone, at));

/** Words of the slip that only change with the language or on opening it. */
function fillSlip(): void {
  const lang = i18n.lang;
  $<HTMLSelectElement>('.slip-zone').replaceChildren(
    ...ZONE_IDS.map((zone) => {
      const label = fill('zoneOption', {
        place: placeOf(zone, lang),
        zone: `${i18n.t('utc')}${localDigits(offsetText(zone), lang)}`,
      });
      return new Option(label, String(zone), false, zone === chosenZone);
    }),
  );
  document.querySelectorAll<HTMLElement>('.choices span').forEach((span, i) => (span.textContent = messages[lang][MESSAGES[i]!]));
  // the shell in the slip's corner, printed in every ink like the plate
  const canvas = $<HTMLCanvasElement>('.slip-print');
  const size = canvas.clientWidth || 72;
  canvas.width = canvas.height = Math.round(size * dpr());
  const image = sprite(PLATES[index]!, WHOLE, Math.round(canvas.width / 2.3), 1, dpr());
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, (canvas.width - image.width) / 2, (canvas.height - image.height) / 2);
}

function goTo(next: typeof view): void {
  view = next;
  if (view === 'yours' && order) index = PLATES.indexOf(order.shell);
  if (view !== 'yours') already = fresh = false;
  render();
}

async function placeOrder(): Promise<void> {
  const message = chosenMessage;
  if (!message || sending) return;
  sending = true;
  renderSlip();
  const wish = { shell: PLATES[index]!, message, zone: chosenZone, player: playerToken() };
  const sent = Date.now();
  const answer = rehearsal ? null : await sendOrder(wish);
  sending = false;
  if (answer === 'closed') return renderSlip();
  if (answer && answer !== 'busy' && real) clock.addSample({ sent, received: Date.now(), server: answer.now });
  busy = answer === 'busy';
  if (rehearsal) {
    // a full minute before the pretend midnight, to try the reminder and the picture
    order = { shell: wish.shell, message, zone: chosenZone, number: null };
    began = midnightOf(chosenZone) - 60_000 - performance.now();
    awaited.delete(chosenZone);
    planned.delete(chosenZone);
    asked.delete(chosenZone);
  } else if (answer && answer !== 'busy') {
    order = { shell: answer.shell, message: answer.message, zone: answer.zone, number: answer.number };
    already = answer.repeat && (answer.shell !== wish.shell || answer.message !== message);
  } else {
    // no desk, or a full one: it still opens, unnumbered, at the midnight it would have had
    const zone = openZone(chosenZone, now());
    if (zone === null) return renderSlip();
    order = { shell: wish.shell, message, zone, number: null };
  }
  keepOrder(order);
  fresh = true;
  goTo('yours');
  plate.scrollIntoView({ block: 'nearest' });
}

/** An order the desk never answered is offered once more on a later visit, while there is time. */
async function renumber(): Promise<void> {
  const held = order;
  if (rehearsal || !held || held.number !== null || openZone(held.zone, now()) !== held.zone) return;
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 3000));
  const answer = await sendOrder({ shell: held.shell, message: held.message, zone: held.zone, player: playerToken() });
  if (!answer || answer === 'closed' || answer === 'busy') return;
  order = { shell: answer.shell, message: answer.message, zone: answer.zone, number: answer.number };
  keepOrder(order);
  fresh = true;
  if (view === 'yours') goTo('yours');
}

/** One request for each zone's list; a list once seen is kept, for it never changes. */
const asked = new Map<number, Promise<FrozenSky | null>>();
const failed = new Set<number>();
function load(zone: number): Promise<FrozenSky | null> {
  if (rehearsal) return Promise.resolve(catalogueSky(zone));
  let sky = asked.get(zone);
  if (!sky) {
    const kept = keptSky(zone);
    sky = kept
      ? Promise.resolve(kept)
      : fetchSky(zone).then((found) => {
          if (found) keepSky(found);
          else failed.add(zone);
          return found;
        });
    asked.set(zone, sky);
  }
  return sky;
}

/** A rehearsal's sky: a few plates from the catalogue, and the page says that is what they are. */
function catalogueSky(zone: number): FrozenSky {
  const draw = [0, 2, 5, 7, 3].map((shell, i) => [0, shell, (i * 5 + 1) % MESSAGES.length] as [number, number, number]);
  return { zone, frozen: true, total: draw.length, shells: [], messages: [], draw };
}

const show = createShow({
  sound,
  lang: () => i18n.lang,
  still: () => reduced.matches,
  load,
  order: () => order,
  watchable,
  rehearsal,
  onShare: () => void sharePicture(),
  onClose: () => {
    applyNight();
    renderPlate();
  },
});

function openShow(zone: number, skip = 0): void {
  clearTimeout(again);
  sky.clear();
  $<HTMLMetaElement>('meta[name="theme-color"]').content = INDIGO;
  void show.open(zone, skip);
}

function reminder(kept: Kept): Reminder {
  return {
    at: midnightOf(kept.zone),
    zone: kept.zone,
    title: `${rehearsal ? `${i18n.t('rehearsal')}: ` : ''}${fill('eventTitle', { place: placeOf(kept.zone, i18n.lang) })}`,
    note: i18n.t('eventNote'),
    url: SITE && `${SITE}/firework/`,
  };
}

/** The picture of the plate before its midnight, or of the sky after it. */
async function composeCard(kept: Kept, lang: typeof i18n.lang): Promise<Card> {
  const place = placeOf(kept.zone, lang);
  const common = {
    lang,
    shell: kept.shell,
    invite: i18n.t(passedAll() ? 'cardClosed' : 'cardInvite'),
    address: siteAddress('/firework'),
    mark: rehearsal ? i18n.t('rehearsal') : '',
  };
  const stamp = kept.number === null ? '' : `${i18n.t('stampNo')} ${count(kept.number, lang)}`;
  const message = messages[lang][kept.message];
  if (midnightOf(kept.zone) > now())
    return {
      ...common,
      kind: 'plate',
      heading: i18n.t('cardTitle'),
      stamp,
      message,
      name: i18n.t(kept.shell),
      opens: fill('cardOpens', { place }),
      date: i18n.t('cardDate'),
    };
  const data = await load(kept.zone);
  // only a count the order book gave; a rehearsal has none
  const total = !rehearsal && data?.total ? data.total : 0;
  const mine = !!total && kept.number !== null;
  const one = total === 1;
  return {
    ...common,
    kind: 'sky',
    title: fill('showTitle', { place }),
    total: total ? fill(mine ? (one ? 'countMineOne' : 'countMine') : one ? 'countOtherOne' : 'countOther', { n: count(total, lang) }) : '',
    who: kept.number === null ? i18n.t('noLine') : [i18n.t('yourLine'), stamp, place].join(' · '),
    message,
    others: rehearsal ? [] : (data?.draw ?? []).filter(([n]) => n !== kept.number).map(([, shell]) => shell),
    travel: travelAt(midnightOf(kept.zone), list),
  };
}

/** No one anywhere can order any more. */
const passedAll = () => openZone(ZONE_IDS[0]!, now()) === null;

async function sharePicture(): Promise<void> {
  const kept = order;
  if (!kept) return;
  const lang = i18n.lang;
  const after = midnightOf(kept.zone) <= now();
  const key = !after ? 'shareText' : passedAll() ? 'shareTextClosed' : 'shareTextAfter';
  const text = `${fill(key, { place: placeOf(kept.zone, lang) })} ${SITE || location.origin}/firework/`;
  const words = {
    label: i18n.t('sheetLabel'),
    printing: i18n.t('printing'),
    send: i18n.t('send'),
    save: i18n.t('save'),
    close: i18n.t('close'),
    sendFailed: i18n.t('sendFailed'),
    cardFailed: i18n.t('cardFailed'),
    retry: i18n.t('retry'),
  };
  const { openSheet } = await import('./card/sheet');
  openSheet(() => composeCard(kept, lang), text, words);
}

/** Zones whose midnight this page has seen coming: only those open by themselves. */
const awaited = new Set<number>();
const planned = new Set<number>();

/** Asks for the sky at a random moment before midnight, and turns the page when it strikes. */
function watchClock(): void {
  const zone = order?.zone ?? home;
  const at = midnightOf(zone);
  const t = now();
  if (t < at) {
    awaited.add(zone);
    if (at - t <= 120_000 && !planned.has(zone)) {
      planned.add(zone);
      window.setTimeout(() => void load(zone), askAt(t, at) - t);
    }
  } else if (awaited.has(zone) && document.visibilityState === 'visible') {
    awaited.delete(zone);
    openShow(zone);
  }
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && watchClock());

function renderPlate(): void {
  const key = PLATES[index]!;
  const lang = i18n.lang;
  renderCaption();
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
  const state = { now: now(), list, mine: order ? midnightOf(order.zone) : ownMidnight };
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
  else {
    renderWorld();
    renderCaption();
    if (view === 'slip') renderSlip();
  }
  watchClock();
  window.setTimeout(tick, 1000 - (now() % 1000) + 5);
}

/** Asks our own host what time it is, by way of the Date header on the page itself. */
async function syncClock(): Promise<void> {
  if (!real) return;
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
  document.querySelectorAll('.mute').forEach((b) => b.setAttribute('aria-pressed', String(sound.muted)));
  document.documentElement.dataset.view = view;
  plate.hidden = $('.turn').hidden = $('.world').hidden = view === 'slip';
  $('.turn').hidden ||= view === 'yours';
  $('.slip').hidden = view !== 'slip';
  if (view === 'slip') {
    fillSlip();
    renderSlip();
  }
  show.words();
  document
    .querySelectorAll<HTMLElement>('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === i18n.lang)));
  renderPlate();
  renderWorld();
}

function turn(to: number, direction: number): void {
  if (to === index || view !== 'book') return;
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
document.querySelectorAll('.mute').forEach((mute) =>
  mute.addEventListener('click', () => {
    sound.unlock();
    sound.setMuted(!sound.muted);
    document.querySelectorAll('.mute').forEach((b) => b.setAttribute('aria-pressed', String(sound.muted)));
  }),
);

$('.choices').append(
  ...MESSAGES.map((id) => {
    const item = document.createElement('li');
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'message';
    radio.value = id;
    radio.addEventListener('change', () => {
      chosenMessage = id;
      renderSlip();
    });
    label.append(radio, document.createElement('span'));
    item.append(label);
    return item;
  }),
);
$<HTMLSelectElement>('.slip-zone').addEventListener('change', (e) => {
  chosenZone = Number((e.target as HTMLSelectElement).value);
  renderSlip();
});
$('.order').addEventListener('click', () => {
  sound.unlock();
  goTo('slip');
  $('.slip').scrollIntoView();
});
$('.slip-back').addEventListener('click', () => goTo('book'));
$('.slip-send').addEventListener('click', () => {
  sound.unlock();
  void placeOrder();
});
$('.ticket').addEventListener('click', () => goTo(view === 'yours' ? 'book' : 'yours'));
$('.share-card').addEventListener('click', () => void sharePicture());
$('.calendar').addEventListener('click', () => {
  if (order) download('firework-2027.ics', new Blob([ics(reminder(order), Date.now())], { type: 'text/calendar;charset=utf-8' }));
});
$('.watch').addEventListener('click', () => {
  sound.unlock();
  const zone = offered();
  if (zone === null) return;
  // a tap is a fresh wish to see it, so a list that could not be had is asked for again
  if (failed.delete(zone)) asked.delete(zone);
  openShow(zone);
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
void syncClock().then(renumber);
addEventListener('resize', renderWorld);

if (isTestHost()) {
  const query = new URLSearchParams(location.search);
  const many = Number(query.get('sky'));
  if (many > 0) stress(Math.min(many, 200));
  // ?watch=360&skip=60 opens a zone's sky part of the way through, to look at it and time it
  if (query.has('watch')) openShow(Number(query.get('watch')), Number(query.get('skip')));
}
