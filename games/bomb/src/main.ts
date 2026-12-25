/** The page: one label that changes with where the bomb is. Opening a link asks the server nothing;
    only a tap (or a refresh of a turn this phone lit) does. */
import '@fontsource/anek-bangla/bengali-400.css';
import '@fontsource/anek-bangla/bengali-800.css';
import '@fontsource/anek-bangla/latin-400.css';
import '@fontsource/anek-bangla/latin-800.css';
import '@fontsource/bowlby-one/latin-400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { showMaker } from '../../../shared/maker';
import { stableHash } from '../../../shared/random';
import { siteAddress } from '../../../shared/site';
import { createTally } from '../../../shared/tally';
import { drawQuestion } from './ask';
import { drawBorder } from './border';
import { BRANDS, makeLabel, type Label } from './brand';
import type { Moment } from './card/card';
import type { Counter } from './counters';
import { boomArt } from './label/boom';
import { medallion, type Mood } from './label/mascot';
import { brandName, drawBrand } from './label/masthead';
import { practiceCracker, server, type Action, type Body, type Post } from './net';
import { practiceQuestion } from './questions/practice';
import { IDS, isQuestion, optionIds, question } from './questions';
import { GRACE_MS, turnMs } from './rules/engine';
import type { Reply, Summary } from './rules/report';
import { canSend, pictureFor, send } from './send';
import { bang, fuse, relief, sound } from './sounds';
import { playerToken, recall, remember } from './store';
import { QUIPS, TAUNTS, digits, span, strings, type Key } from './strings';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

type Note = 'own' | 'held' | 'used' | 'expired' | 'gone';

interface Ask {
  k: 'ask';
  id: string;
  options: readonly string[];
  flipped: boolean;
  hand: number;
  total: number;
  /** performance.now() when the time shown runs out */
  ends: number;
  /** and when the server, allowance included, will have closed the turn */
  closes: number;
  sending?: string;
  missed?: boolean;
}

interface Boom {
  k: 'boom';
  hands: number;
  survived?: number;
  ms?: number;
  cause: Summary['cause'];
  /** it went off in this player's hand */
  mine: boolean;
  flipped?: boolean;
}

type Screen =
  | { k: 'home' }
  | { k: 'ready' }
  | { k: 'striking' }
  | Ask
  | { k: 'passed'; hand: number; next: string; took?: number; news?: 'notYet' | 'cannotAsk'; survived?: number }
  | Boom
  | { k: 'note'; note: Note; next?: string; news?: 'notYet' | 'cannotAsk'; survived?: number }
  | { k: 'complete'; hands: number }
  | { k: 'down'; retry: () => void; busy?: boolean }
  | { k: 'hand' };

/* ?label=N prints a chosen label. ?burn=0..1 and ?test are for the tests and screenshots only. */
const params = new URLSearchParams(location.search);
const i18n = createI18n<Key>(strings, () => render());
const t = (key: Key, n?: number) => i18n.t(key).replace('{n}', digits(n ?? '', i18n.lang));

const root = el('.label');
const border = el<SVGSVGElement>('.border');
const art = el('.medallion');
const ask = el('.ask');
const tally = createTally<Counter>('bomb');
const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;
const homeLabel = () => makeLabel(params.has('label') ? Number(params.get('label')) : freshSeed());

let screen: Screen = { k: 'home' };
/** the bomb and link this page is about */
let here: { bomb: string; turn: string } | undefined;
let label: Label = homeLabel();
/** set while the practice cracker is being passed round */
let practice: Post | undefined;
let burn = Number(params.get('burn') ?? 0);
/** counts screens, so that a late reply for an old one is dropped */
let era = 0;
let ticker: number | undefined;
let putOut = () => {};

const post: (action: Action, body?: Body) => ReturnType<Post> = (action, body = {}) =>
  (practice ?? server)(action, { ...body, player: playerToken() });

function drawEdge(): void {
  const box = border.getBoundingClientRect();
  drawBorder(border, Math.round(box.width), Math.round(box.height), burn);
}

function setBurn(progress: number): void {
  burn = progress;
  drawEdge();
}

/** The brand on top, and again underneath in the other script. */
function drawName(): void {
  drawBrand(el('.brand'), label, i18n.lang);
  const other: Lang = i18n.lang === 'en' ? 'bn' : 'en';
  const twin = el('.twin-name');
  twin.lang = other;
  twin.textContent = other === 'en' ? brandName(label, other).toUpperCase() : brandName(label, other);
  const tag = el('.tag');
  tag.textContent = i18n.lang === 'en' ? brandName(label, 'en').toUpperCase() : brandName(label, 'bn');
  // a long name is set smaller, as much as it needs to stay on its one line
  tag.style.fontSize = '';
  if (tag.scrollWidth > tag.clientWidth) {
    tag.style.fontSize = `${(parseFloat(getComputedStyle(tag).fontSize) * tag.clientWidth * 0.97) / tag.scrollWidth}px`;
  }
}

let drawn = '';
function drawTiger(mood: Mood): void {
  const key = `${label.seed} ${mood}`;
  if (key !== drawn) {
    drawn = key;
    art.innerHTML = medallion(label, mood);
  }
  const names = { worried: 'mascot', flipped: 'mascotFlipped', happy: 'mascotHappy', singed: 'mascotSinged' } as const;
  art.setAttribute('aria-label', i18n.t(names[mood]));
}

type Do = { text: string; run?: () => void; main?: boolean; mount?: (button: HTMLButtonElement) => void };

function buttons(host: HTMLElement, list: Do[]): void {
  host.replaceChildren(
    ...list.map(({ text, run, main, mount }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = main ? 'panel primary' : 'panel';
      button.textContent = text;
      button.disabled = !run;
      if (run) button.addEventListener('click', run);
      mount?.(button);
      return button;
    }),
  );
}

function card(grade: string, pitch: string, actions: Do[], extra: { slip?: string; said?: string } = {}): void {
  el('.grade').textContent = grade;
  el('.pitch').textContent = pitch;
  for (const [selector, text] of [['.slip', extra.slip], ['.said', extra.said]] as const) {
    el(selector).textContent = text ?? '';
    el(selector).hidden = !text;
  }
  buttons(el('.actions'), actions);
}

const shareUrl = (next: string) => `${location.origin}${location.pathname}#b=${here!.bomb}.${next}`;
const taunt = (next: string) => {
  const list = TAUNTS[i18n.lang];
  return list[stableHash(next) % list.length]!;
};

function copy(next: string): void {
  const mine = era;
  const said = (copied: boolean) => {
    if (mine !== era) return;
    const line = el('.said');
    line.textContent = copied ? t('copied') : `${t('copyByHand')} ${shareUrl(next)}`;
    line.hidden = false;
    // no clipboard: leave the link selected, ready for the phone's own copy
    if (!copied) getSelection()?.selectAllChildren(line);
  };
  const written = navigator.clipboard?.writeText(`${taunt(next)} ${shareUrl(next)}`);
  if (written) written.then(() => said(true), () => said(false));
  else said(false);
}

/** The share sheet must be asked for inside the tap itself. */
function share(next: string): void {
  if (!navigator.share) return copy(next);
  navigator.share({ text: taunt(next), url: shareUrl(next) }).catch((error: Error) => {
    if (error.name !== 'AbortError') copy(next);
  });
}

const passing = (next: string): Do[] => [
  { text: t('passBtn'), run: () => share(next), main: true },
  { text: t('copyBtn'), run: () => copy(next) },
];

/** The button that sends a picture of this moment. It wakes, in place, once the picture is drawn. */
function pictureButton(moment: Moment): Do[] {
  const picture = pictureFor(moment, label, i18n.lang);
  const address = siteAddress('/bomb');
  const text = `${t(moment.kind === 'boom' ? 'picBoomText' : 'picSafeText')}${address ? ` ${address}` : ''}`;
  const mount = (button: HTMLButtonElement) =>
    void picture.then(
      (file) => {
        button.textContent = t(canSend(file) ? 'sendPic' : 'savePic');
        button.disabled = false;
        button.addEventListener('click', () => {
          // counted at the tap: the share sheet may hide the page before anything else can run
          tally.add('cards');
          send(file, text, () => (button.textContent = t('saved')));
        });
      },
      () => button.remove(),
    );
  return [{ text: t('drawing'), mount }];
}

const NOTES: Record<Note, [Key, Key]> = {
  own: ['ownHead', 'ownPitch'],
  held: ['heldHead', 'heldPitch'],
  used: ['usedHead', 'usedPitch'],
  expired: ['expiredHead', 'expiredPitch'],
  gone: ['goneHead', 'gonePitch'],
};

function drawBoom(now: Boom): void {
  el('.bang').textContent = now.mine ? t('boom') : t('blewHead');
  el('.bang').classList.toggle('long', !now.mine);
  el('.cause').textContent = !now.mine
    ? t('causeElsewhere')
    : now.cause === 'timeout' ? t('causeTimeout') : now.flipped ? t('causeSensible') : t('causeWrong');
  const holder = el('.boom .art');
  if (holder.dataset.seed !== String(label.seed)) {
    holder.dataset.seed = String(label.seed);
    holder.innerHTML = boomArt(label.seed);
  }
  holder.setAttribute('aria-label', t('mascotSinged'));
  const quips = QUIPS[i18n.lang];
  const quip = quips[(label.seed + now.hands) % quips.length]!;
  el('.quip').textContent = quip;
  const name = brandName(label, i18n.lang);
  const rows: [string, string][] = [[t('sumHands'), digits(now.hands, i18n.lang)]];
  if (now.ms !== undefined) rows.push([t('sumTime'), span(now.ms, i18n.lang)]);
  el('.chain').replaceChildren(
    ...rows.map(([term, value]) => {
      const row = document.createElement('div');
      row.append(Object.assign(document.createElement('dt'), { textContent: term }), Object.assign(document.createElement('dd'), { textContent: value }));
      return row;
    }),
  );
  el('.boom-tag').textContent = practice ? `${t('practice')} · ${name}` : name;
  el('.boom-tag').hidden = false;
  buttons(
    el('.boom-actions'),
    practice
      ? [{ text: t('again'), run: () => void startPractice(), main: true }, { text: t('realOne'), run: goHome }]
      : [
          { text: t('newBomb'), run: goHome, main: true },
          ...(now.mine ? pictureButton({ kind: 'boom', hands: now.hands, ms: now.ms, quip }) : []),
        ],
  );
}

function render(): void {
  const now = screen;
  document.title = i18n.t('pageTitle');
  showMaker(i18n.lang);
  root.dataset.screen = now.k;
  root.classList.toggle('asking', now.k === 'ask');
  root.classList.toggle('flipped', now.k === 'ask' && now.flipped);
  root.classList.toggle('practising', Boolean(practice));

  const lang = el('.lang');
  lang.textContent = i18n.t('otherLang');
  lang.lang = i18n.lang === 'en' ? 'bn' : 'en';
  const mute = el('.mute');
  mute.setAttribute('aria-label', i18n.t('mute'));
  mute.setAttribute('aria-pressed', String(sound.muted));

  const reg = el('.reg');
  reg.hidden = now.k === 'ask';
  reg.textContent = practice ? t('practice') : i18n.lang === 'en' ? `REGD. No. ${label.reg}` : `রেজি. নং ${digits(label.reg, 'bn')}`;
  const trade = document.createElement('b');
  trade.setAttribute('aria-hidden', 'true');
  reg.append(trade);
  el('.count').hidden = now.k !== 'ask';
  el('.count').setAttribute('aria-label', t('seconds'));
  drawName();

  el('.boom').hidden = now.k !== 'boom';
  el('.print').inert = now.k === 'boom';
  ask.hidden = now.k !== 'ask';
  el('.counter').hidden = now.k === 'ask' || now.k === 'boom';
  drawTiger(now.k === 'ask' && now.flipped ? 'flipped' : now.k === 'passed' || now.k === 'complete' ? 'happy' : 'worried');

  switch (now.k) {
    case 'home':
      card(t('grade'), t('pitch'), [{ text: t('lightNew'), run: () => void lightNew(), main: true }]);
      break;
    case 'ready':
      card(t('readyHead'), t('readyPitch'), [{ text: t('lightIt'), run: () => void light(), main: true }], { slip: t('readyWarn') });
      break;
    case 'striking':
      card(t('grade'), '', [{ text: t('striking'), main: true }]);
      break;
    case 'ask': {
      ask.querySelector('.kicker')!.textContent = t('flipKicker');
      ask.querySelector<HTMLElement>('.kicker')!.hidden = !now.flipped;
      const rule = ask.querySelector('.rule-text')!;
      rule.textContent = t(now.flipped ? 'flipRule' : 'rule');
      // the one word that matters, stamped bigger
      if (now.flipped) rule.innerHTML = rule.textContent!.replace(/YOU|নিজের মতো/, '<strong>$&</strong>');
      const text = isQuestion(now.id) ? question(now.id, i18n.lang, now.options) : practiceQuestion(now.id, i18n.lang, now.options);
      drawQuestion(ask, text);
      for (const button of ask.querySelectorAll<HTMLButtonElement>('.choice')) {
        button.disabled = now.sending !== undefined;
        button.classList.toggle('chosen', button.dataset.option === now.sending);
        button.addEventListener('click', () => void choose(button.dataset.option!));
      }
      const missed = ask.querySelector<HTMLElement>('.missed')!;
      missed.textContent = t('missed');
      missed.hidden = !now.missed;
      break;
    }
    case 'passed':
      card(
        t('passHead'),
        t('passPitch'),
        [
          ...passing(now.next),
          ...(practice
            ? []
            : [{ text: t('didIt'), run: () => void didIt() }, ...pictureButton({ kind: 'safe', hands: now.hand + 1, took: now.took })]),
        ],
        {
          slip: taunt(now.next),
          said: now.news === 'notYet' ? t('notYet', now.survived) : now.news && t(now.news),
        },
      );
      break;
    case 'boom':
      drawBoom(now);
      break;
    case 'note':
      card(
        t(NOTES[now.note][0]),
        t(NOTES[now.note][1]),
        [
          ...(now.next ? passing(now.next) : []),
          ...(now.note === 'used' || (now.note === 'own' && here) ? [{ text: t('didIt'), run: () => void didIt() }] : []),
          ...(now.next ? [] : [{ text: t('newBomb'), run: goHome, main: true }]),
        ],
        { said: now.news === 'notYet' ? t('notYet', now.survived) : now.news && t(now.news) },
      );
      break;
    case 'complete':
      card(t('passHead'), t('complete', now.hands), [
        { text: t('newBomb'), run: goHome, main: true },
        ...pictureButton({ kind: 'safe', hands: now.hands }),
      ]);
      break;
    case 'down':
      card(t(now.busy ? 'busyHead' : 'downHead'), t(now.busy ? 'busyPitch' : 'downPitch'), [
        { text: t('practiceBtn'), run: () => void startPractice(), main: true },
        { text: t('retry'), run: now.retry },
      ]);
      break;
    case 'hand':
      card(t('handHead'), t('handPitch'), [{ text: t('handBtn'), run: () => void light(), main: true }]);
      break;
  }
}

/** Changes screen: stops whatever the last one was doing. */
function show(next: Screen): number {
  window.clearInterval(ticker);
  if (screen.k === 'ask' && next.k !== 'ask') putOut();
  screen = next;
  render();
  return ++era;
}

function tick(): void {
  const now = screen;
  if (now.k !== 'ask') return;
  const left = Math.max(0, now.ends - performance.now());
  const count = el('.count');
  const seconds = digits(Math.ceil(left / 1000), i18n.lang);
  if (count.textContent !== seconds) count.textContent = seconds;
  count.classList.toggle('last', left <= 3000);
  setBurn(Math.min(1, 1 - left / now.total));
  if (left <= 0 && now.sending === undefined) void timeUp(now);
}

/** A reply that carries a question: the fuse is burning. `waited` is how long the reply took. */
function burning(reply: Reply, waited: number): void {
  const { id, options, msLeft, flipped } = reply.view.question!;
  // on a slow network show less, so that what is on screen is what the server will still accept
  const shown = Math.max(0, Math.min(msLeft, msLeft + GRACE_MS - waited));
  const started = performance.now();
  show({
    k: 'ask', id, options, flipped: Boolean(flipped), hand: reply.view.hand,
    total: turnMs(reply.view.hand), ends: started + shown, closes: started + msLeft + GRACE_MS,
  });
  remember(here!.turn, { s: 'lit' });
  putOut = fuse(shown);
  tick();
  // stepped, like printed frames
  ticker = window.setInterval(tick, 125);
}

function exploded(reply: Reply, mine: boolean, flipped?: boolean): void {
  const s = reply.summary;
  const boom: Boom = {
    k: 'boom', mine, flipped,
    hands: s?.hands ?? reply.view.hand + 1, survived: s?.survived, ms: s?.ms,
    cause: s?.cause ?? 'timeout',
  };
  if (!practice) {
    // still "lit" means this phone has not counted this bang yet
    if (mine && recall(here!.turn)?.s === 'lit') tally.add('booms');
    remember(here!.turn, { s: 'boom', hands: boom.hands, cause: boom.cause, mine, flipped, ms: boom.ms });
  }
  show(boom);
  setBurn(1);
}

/** Puts on screen whatever the server says about this link. */
function settle(reply: Reply, waited = 0): void {
  const { view, chain, next } = reply;
  if (view.status === 'lit' && view.question) return burning(reply, waited);
  if (view.status === 'waiting') {
    if (reply.reason === 'own-pass') {
      show({ k: 'note', note: 'own', next: here!.turn });
    } else {
      remember(here!.turn, undefined);
      show({ k: 'ready' });
    }
    return;
  }
  if (chain === 'exploded') {
    const mine = view.youHold && view.status === 'exploded';
    return exploded(reply, mine);
  }
  if (chain === 'complete') {
    show({ k: 'complete', hands: view.survived });
    return setBurn(0);
  }
  if (view.status === 'passed' && view.youHold && next) return passed(view.hand, next);
  setBurn(0);
  remember(here!.turn, undefined);
  show({ k: 'note', note: view.status === 'lit' ? 'held' : view.status === 'expired' ? 'expired' : 'used' });
}

function passed(hand: number, next: string, took?: number): void {
  if (practice) {
    here = { ...here!, turn: next };
    show({ k: 'hand' });
    return;
  }
  const before = recall(here!.turn);
  if (before?.s === 'lit') tally.add('passes');
  // asked again later ("Did it blow up?"), the time taken is still the one from the turn
  if (before?.s === 'passed') took ??= before.took;
  remember(here!.turn, { s: 'passed', next, hand, took });
  remember(next, { s: 'own' });
  show({ k: 'passed', hand, next, took });
}

function gone(): void {
  setBurn(0);
  show({ k: 'note', note: 'gone' });
}

function setBomb(bomb: string, turn: string): void {
  here = { bomb, turn };
  label = makeLabel(bomb);
  if (!practice) history.replaceState(null, '', `${location.pathname}${location.search}#b=${bomb}.${turn}`);
}

async function lightNew(): Promise<void> {
  sound.unlock();
  const mine = show({ k: 'striking' });
  const sent = performance.now();
  const reply = await post('new');
  if (mine !== era) return;
  if (typeof reply === 'string') {
    show({ k: 'down', retry: () => void lightNew(), busy: reply === 'busy' });
    return;
  }
  tally.add('lit');
  setBomb(reply.bomb!, reply.turn!);
  burning(reply, performance.now() - sent);
}

/** Lights the current link: the first tap on a passed link, and each hand of the practice cracker. */
async function light(): Promise<void> {
  sound.unlock();
  setBurn(0);
  const mine = show({ k: 'striking' });
  // written down first: a refresh while the match is striking must come back to this turn
  if (!practice) remember(here!.turn, { s: 'lit' });
  const sent = performance.now();
  const reply = await post('light', here);
  if (mine !== era) return;
  if (reply === 'gone') gone();
  else if (typeof reply === 'string') show({ k: 'down', retry: () => void light() });
  else settle(reply, performance.now() - sent);
}

async function choose(choice: string): Promise<void> {
  const now = screen;
  if (now.k !== 'ask' || now.sending !== undefined) return;
  const mine = era;
  now.sending = choice;
  now.missed = false;
  const took = Math.max(0, now.total - (now.ends - performance.now()));
  render();
  const reply = await post('answer', { ...here!, choice });
  if (mine !== era) return;
  if (reply === 'gone') return gone();
  if (typeof reply === 'string') {
    now.sending = undefined;
    // time left: say so and let them tap again; none left: find out what the server has
    if (performance.now() >= now.ends) return void timeUp(now);
    now.missed = true;
    render();
    return;
  }
  const { view } = reply;
  if (view.status === 'passed') {
    relief();
    putOut();
    if (reply.chain === 'complete') {
      if (!practice) tally.add('passes');
      return settle(reply);
    }
    passed(view.hand, reply.next!, took);
  } else if (view.status === 'exploded') {
    putOut();
    bang();
    exploded(reply, true, now.flipped);
  } else settle(reply);
}

/** The time on screen ran out with no answer. Bang now; ask once, later, how the chain ended. */
async function timeUp(was: Ask): Promise<void> {
  putOut();
  bang();
  const boom: Boom = { k: 'boom', mine: true, cause: 'timeout', hands: was.hand + 1 };
  if (!practice) {
    tally.add('booms');
    remember(here!.turn, { s: 'boom', hands: boom.hands, cause: 'timeout', mine: true });
  }
  const mine = show(boom);
  setBurn(1);
  // not before the server has closed the turn, or it would still call it lit
  await new Promise((done) => setTimeout(done, Math.max(0, was.closes - performance.now()) + 250));
  if (mine !== era) return;
  const reply = await post('again', here);
  if (mine !== era || typeof reply === 'string') return;
  if (reply.view.status === 'passed') return settle(reply);
  if (!reply.summary) return;
  Object.assign(boom, { ms: reply.summary.ms, hands: reply.summary.hands, cause: reply.summary.cause });
  if (!practice) remember(here!.turn, { s: 'boom', hands: boom.hands, cause: boom.cause, mine: true, ms: boom.ms });
  render();
}

/** "Did it blow up?" */
async function didIt(): Promise<void> {
  const mine = era;
  const now = screen;
  const reply = await post('again', here);
  if (mine !== era) return;
  if (reply === 'gone') return gone();
  if (now.k !== 'passed' && now.k !== 'note') return;
  if (typeof reply === 'string') {
    now.news = 'cannotAsk';
    return render();
  }
  if (reply.chain === 'running') {
    now.news = 'notYet';
    now.survived = reply.view.survived;
    return render();
  }
  settle(reply);
}

/** A refresh of a turn this phone lit: the server says how much time is left, never more. */
async function comeBack(): Promise<void> {
  const mine = show({ k: 'striking' });
  const sent = performance.now();
  const reply = await post('again', here);
  if (mine !== era) return;
  if (reply === 'gone') gone();
  else if (typeof reply === 'string') show({ k: 'down', retry: () => void comeBack() });
  else settle(reply, performance.now() - sent);
}

async function startPractice(): Promise<void> {
  sound.unlock();
  practice = practiceCracker();
  history.replaceState(null, '', location.pathname + location.search);
  const reply = await practice('new', {});
  if (typeof reply === 'string') return;
  here = { bomb: reply.bomb!, turn: reply.turn! };
  label = makeLabel(reply.bomb!);
  burning(reply, 0);
}

function goHome(): void {
  practice = undefined;
  here = undefined;
  history.replaceState(null, '', location.pathname + location.search);
  label = homeLabel();
  setBurn(0);
  show({ k: 'home' });
}

/** Reads the link. Draws from it and from what this phone remembers, asking the server nothing,
    except to come back to a turn it had lit. */
function open(): void {
  const link = /^#b=([a-z2-9]{20})\.([a-z2-9]{20})$/.exec(location.hash);
  practice = undefined;
  if (!link) {
    here = undefined;
    setBurn(Number(params.get('burn') ?? 0));
    show(location.hash.startsWith('#b=') ? { k: 'note', note: 'gone' } : { k: 'home' });
    return;
  }
  here = { bomb: link[1]!, turn: link[2]! };
  label = makeLabel(here.bomb);
  setBurn(0);
  const memory = recall(here.turn);
  if (!memory) show({ k: 'ready' });
  else if (memory.s === 'lit') void comeBack();
  else if (memory.s === 'own') show({ k: 'note', note: 'own', next: here.turn });
  else if (memory.s === 'passed') show({ k: 'passed', hand: memory.hand ?? 0, next: memory.next, took: memory.took });
  else {
    const { s: _, ...boom } = memory;
    show({ k: 'boom', ...boom });
    setBurn(1);
  }
}

el('.lang').addEventListener('click', () => i18n.set(i18n.lang === 'en' ? 'bn' : 'en'));
el('.mute').addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  render();
});
addEventListener('hashchange', open);
// a phone that slept does not run the ticker; catch up as soon as it is looked at
addEventListener('visibilitychange', tick);

new ResizeObserver(() => {
  drawEdge();
  drawName();
}).observe(root);
i18n.start();
open();
// names are measured to be condensed, so measure again once the fonts have arrived
void document.fonts.ready.then(drawName);
document.fonts.addEventListener('loadingdone', drawName);

/* Test and screenshot states: any question on the label, any brand, any point of the fuse. */
if (params.has('test')) {
  const showQuestion = (index: number, flipped = false) => {
    const id = IDS[index]!;
    show({ k: 'ask', id, options: optionIds(id), flipped, hand: 0, total: 10_000, ends: performance.now() + 7000, closes: 0 });
    el('.count').textContent = digits(7, i18n.lang);
  };
  if (params.has('q')) showQuestion(Number(params.get('q')), params.has('flip'));
  Object.assign(window, {
    bombTest: {
      questions: IDS.length,
      showQuestion,
      brands: BRANDS.length,
      showBrand(index: number) {
        label = { ...label, brand: BRANDS[index]! };
        drawName();
      },
      burn: setBurn,
    },
  });
}
