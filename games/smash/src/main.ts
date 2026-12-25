import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/galada/bengali-400.css';
import '@fontsource/baloo-da-2/latin-700.css';
import '@fontsource/baloo-da-2/bengali-700.css';
import './style.css';
import { seededRandom } from '../../../shared/random';
import { createI18n } from '../../../shared/i18n';
import { showMaker } from '../../../shared/maker';
import { createSound } from '../../../shared/sound';
import { backdrop } from './art/backdrop';
import { lettering } from './art/lettering';
import { CREAM, RED, YELLOW } from './art/palette';
import type { Category } from './counters';
import { decor, REWARDS } from './decor';
import { layout, type Layout } from './layout';
import type { Kind, Label } from './objects/types';
import { createPicker } from './picker';
import { reading, showPlate } from './plate';
import { createSheet } from './sheet';
import { createStage, type Shot, type State } from './stage';
import type { Tool } from './tools';
import { NOUNS, strings, type Key } from './strings';
import { createWorldCount } from './world';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

const i18n = createI18n<Key>(strings, render);
const sound = createSound();

const panel = el('.panel');
const back = el<SVGSVGElement>('.backdrop');
const decorArt = el<SVGSVGElement>('.decor');
const titleArt = el<SVGSVGElement>('.title');
const sloganArt = el<SVGSVGElement>('.slogan-art');
const langButton = el<HTMLButtonElement>('.lang');
const muteButton = el<HTMLButtonElement>('.mute');
const hit = el<HTMLButtonElement>('.hit');
const again = el<HTMLButtonElement>('.again');
const replayButton = el<HTMLButtonElement>('.replay');
const shareButton = el<HTMLButtonElement>('.share');
const board = el<HTMLButtonElement>('.board');
const combo = el('.combo');
const plate = el('.plate');
const crashArt = el<SVGSVGElement>('.crash');
const live = el('.live');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const seed = Number(query.get('seed')) || Math.floor(Math.random() * 2 ** 32);
let keyboard = false;

let kind: Kind = 'bottle';
let tool: Tool = 'hammer';
/** the player's words and their kind of trouble: held in memory, never stored or sent */
let words = '';
let category: Category = 'other';
/** smashes this visit, replays not counted */
let smashes = 0;

const world = createWorldCount(showCount);

const stage = createStage({
  canvas: el<HTMLCanvasElement>('.glass'),
  kick: el('.panel'),
  sound,
  rand: seededRandom(seed),
  still: () => still.matches,
  onState: show,
  onSmash,
  manual: query.has('manual'),
});
// filmstrips and tests step the clock themselves
if (query.has('manual')) Object.assign(window, { smashStage: stage });

const picker = createPicker(el('.picker'), (next) => {
  // the same thing again, with its wreckage on the floor, is "again"
  if (next === kind && stage.state === 'settled') return stage.sweep();
  kind = next;
  picker.choose(kind);
  stage.set(kind, label());
  nameHit();
}, () => {
  tool = tool === 'hammer' ? 'stamp' : 'hammer';
  holdTool();
  live.textContent = i18n.t(`tool_${tool}`);
});

const sheet = createSheet(el<HTMLDialogElement>('.sheet'), () => i18n.lang, (chosen) => {
  words = chosen.words;
  category = words ? chosen.category : 'other';
  nameBoard();
  nameHit();
  stage.set(kind, label());
  showCount();
});

const titleFont = () => (i18n.lang === 'bn' ? 'Galada, Shrikhand, cursive' : 'Shrikhand, Galada, cursive');
const label = (): Label => ({ words, year: i18n.t('line2'), font: titleFont() });

/** Fetch the faces in use before measuring the lettering. */
const faces = () =>
  Promise.all([
    // the subset files carry no unicode-range: naming Galada would fetch it even for Latin words
    document.fonts.load(`40px ${i18n.lang === 'en' && !/[\u0980-\u09ff]/.test(words) ? 'Shrikhand' : titleFont()}`, `${i18n.t('title')}${words}`),
    document.fonts.load("700 16px 'Baloo Da 2'", `${i18n.t('other')}${words}`),
  ]).catch(() => {});

let now: Layout;

function show(state: State): void {
  panel.dataset.state = state;
  panel.dataset.shards = String(stage?.shards ?? 0);
  panel.toggleAttribute('data-replay', !!stage?.replaying);
  if (!stage) return;
  if (state === 'falling' && !stage.replaying) {
    live.textContent = `${i18n.t('broken')} ${words}`;
  } else if (state === 'ready') {
    live.textContent = '';
    picker.choose(stage.kind);
  }
  if (state === 'settled') {
    void readyCard();
    if (keyboard) again.focus({ preventScroll: true });
  }
}

function onSmash(_shot: Shot): void {
  smashes++;
  world.add(category);
  const reward = (REWARDS as readonly number[]).indexOf(smashes);
  crash(reward < 0 ? (tool === 'stamp' ? 'stamped' : 'crash') : (['combo3', 'combo5', 'combo10'] as const)[reward]);
  if (reward >= 0) paintDecor();
  combo.textContent = smashes > 1 ? `×${smashes.toLocaleString(i18n.lang === 'bn' ? 'bn-BD' : 'en-US')}` : '';
  showCount();
}

/** The word shouted at the blow: a crash, or what a run of them has earned. */
let shouted: Key = 'crash';
function crash(key: Key = 'crash'): void {
  shouted = key;
  lettering(
    crashArt,
    [{ text: i18n.t(key), size: 100, color: CREAM }],
    { font: titleFont() },
    -7,
  );
}

function showCount(): void {
  showPlate(plate, i18n.lang, reading(i18n.lang, world.of(words ? category : undefined), words ? category : undefined));
}

function paintDecor(): void {
  decorArt.setAttribute('viewBox', `0 0 ${now.w} ${now.h}`);
  decorArt.innerHTML = decor(now, smashes);
}

function nameBoard(): void {
  el('.board-text').textContent = words || i18n.t('write');
  board.classList.toggle('lettered', !!words);
  board.setAttribute('aria-label', words ? `${i18n.t('change')}: ${words}` : i18n.t('write'));
}

function nameHit(): void {
  hit.setAttribute('aria-label', `${i18n.t(`hit_${kind}`)}${words ? `: ${words}` : ''}`);
}

function paint(): void {
  now = layout(panel.clientWidth, panel.clientHeight);
  back.setAttribute('viewBox', `0 0 ${now.w} ${now.h}`);
  back.innerHTML = backdrop(now);
  paintDecor();
  const set = panel.style;
  const sun = now.bottle.base - now.bottle.h * 0.52;
  const pond = now.field.y1 - now.floorY - 21;
  const vars = {
    edge: now.edge,
    'title-y': now.title.y,
    'title-h': now.title.h,
    'bumper-h': now.bumper.h,
    'field-y': now.field.y0,
    'board-y': now.board.y,
    'board-h': now.board.h,
    floor: now.floorY,
    pond,
    medal: Math.min(62, pond - 3),
    sun,
  };
  for (const [name, value] of Object.entries(vars)) set.setProperty(`--${name}`, `${value}px`);
  stage.resize(now);
}

/** The tool in the player's hand, on its button and on the stage. */
function holdTool(): void {
  const word = i18n.t('verdict');
  picker.hold(tool, medal(), `${i18n.t(`tool_${tool}`)}. ${i18n.t('swap')}`, label(), word);
  stage.setTool(tool, word);
}

const medal = () => Math.min(62, now.field.y1 - now.floorY - 24);

function paintPicker(): void {
  picker.paint(medal(), label(), { bottle: i18n.t('name_bottle'), tv: i18n.t('name_tv'), clock: i18n.t('name_clock') });
  picker.choose(kind);
  holdTool();
}

function paintWords(): void {
  const bn = i18n.lang === 'bn';
  const font = titleFont();
  stage.set(kind, label());
  paintPicker();
  crash(shouted);
  lettering(
    titleArt,
    [
      { text: i18n.t('line1'), size: 100, color: YELLOW },
      { text: i18n.t('line2'), size: bn ? 88 : 80, color: YELLOW },
    ],
    { font },
    -3,
  );
  lettering(
    sloganArt,
    [{ text: i18n.t('slogan'), size: 40, color: RED }],
    { font: "'Baloo Da 2', cursive", plain: true },
  );
}

function render(): void {
  for (const node of document.querySelectorAll<HTMLElement>('[data-t]')) {
    node.textContent = i18n.t(node.dataset.t as Key);
  }
  document.title = i18n.t('title');
  showMaker(i18n.lang);
  langButton.textContent = i18n.t('other');
  langButton.setAttribute('aria-label', i18n.t('otherLabel'));
  langButton.lang = i18n.lang === 'bn' ? 'en' : 'bn';
  muteButton.setAttribute('aria-label', i18n.t('mute'));
  muteButton.setAttribute('aria-pressed', String(sound.muted));
  el('.picker').setAttribute('aria-label', i18n.t('pick'));
  nameHit();
  nameBoard();
  sheet.render();
  void faces().then(() => {
    paintWords();
    showCount();
    nameShare();
    if (stage.state === 'settled') void readyCard();
    document.documentElement.dataset.ready = '';
  });
}

/* The share picture. It is drawn as soon as the pieces lie still, so that a tap can share it at once:
   iOS refuses a share that follows slow work. */
let card: { shot: Shot; lang: string; file?: File } | undefined;

const canShare = (file: File) => typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [file] });

function nameShare(): void {
  const file = card?.file;
  shareButton.textContent = i18n.t(file && !canShare(file) ? 'save' : 'share');
}

/** "1,204 traffic jams": only what is true. */
function countLine(): string {
  const key = words ? category : undefined;
  const { world: all } = world.of(key);
  if (!all) return '';
  const locale = i18n.lang === 'bn' ? 'bn-BD' : 'en-US';
  const noun = NOUNS[i18n.lang][key ?? 'all'][all === 1 ? 0 : 1];
  return i18n.t('cardCount').replace('{n}', `${all.toLocaleString(locale)} ${noun}`);
}

async function readyCard(): Promise<void> {
  const shot = stage.shot;
  if (!shot || (card?.shot === shot && card.lang === i18n.lang)) return;
  const mine = (card = { shot, lang: i18n.lang } as NonNullable<typeof card>);
  shareButton.disabled = true;
  try {
    const { makeCard } = await import('./card');
    const file = await makeCard({ ...shot, label: { ...shot.label, year: i18n.t('line2'), font: titleFont() } }, { lang: i18n.lang, font: titleFont(), count: countLine() });
    if (card !== mine) return;
    card.file = file;
    shareButton.disabled = false;
    panel.dataset.card = 'ready';
    nameShare();
  } catch (error) {
    // no picture this time; the next smash tries again
    console.warn(error);
    if (card === mine) card = undefined;
  }
}

function save(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  live.textContent = i18n.t('saved');
}

/** Nothing is awaited before share(): the tap is still warm. */
shareButton.addEventListener('click', () => {
  const file = card?.file;
  if (!file) return;
  if (!canShare(file)) return save(file);
  navigator.share({ files: [file] }).catch((error: unknown) => {
    // closing the share sheet is a choice, not a failure
    if ((error as Error).name !== 'AbortError') save(file);
  });
});
replayButton.addEventListener('click', () => {
  keyboard = false;
  stage.replay();
});

board.addEventListener('click', () => sheet.open(words));
langButton.addEventListener('click', () => i18n.set(i18n.lang === 'en' ? 'bn' : 'en'));
muteButton.addEventListener('click', () => {
  sound.unlock();
  sound.setMuted(!sound.muted);
  muteButton.setAttribute('aria-pressed', String(sound.muted));
});
/* Hold to charge, let go to hit: finger, mouse or keys. */
hit.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  keyboard = false;
  hit.setPointerCapture(e.pointerId);
  const box = panel.getBoundingClientRect();
  stage.press({ x: e.clientX - box.left, y: e.clientY - box.top });
});
hit.addEventListener('pointerup', () => stage.release());
hit.addEventListener('pointercancel', () => stage.cancel());
hit.addEventListener('contextmenu', (e) => e.preventDefault());
const isHitKey = (e: KeyboardEvent) =>
  (e.key === ' ' || e.key === 'Enter') && (e.target === hit || e.target === document.body);
addEventListener('keydown', (e) => {
  if (!isHitKey(e)) return;
  e.preventDefault();
  if (e.repeat) return;
  keyboard = true;
  stage.press();
});
addEventListener('keyup', (e) => {
  if (!isHitKey(e)) return;
  e.preventDefault();
  stage.release();
});
addEventListener('blur', () => stage.cancel());
again.addEventListener('click', (e) => {
  // a click made by Enter or Space has no pointer count
  keyboard = e.detail === 0;
  stage.sweep();
  if (keyboard) hit.focus({ preventScroll: true });
});
addEventListener('resize', () => {
  if (panel.clientWidth === now.w && panel.clientHeight === now.h) return;
  paint();
  paintPicker();
});

paint();
i18n.start();
show('ready');
void world.read();
