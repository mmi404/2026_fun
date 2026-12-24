import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/galada/bengali-400.css';
import '@fontsource/baloo-da-2/latin-700.css';
import '@fontsource/baloo-da-2/bengali-700.css';
import './style.css';
import { seededRandom } from '../../../shared/random';
import { createI18n } from '../../../shared/i18n';
import { createSound } from '../../../shared/sound';
import { backdrop } from './art/backdrop';
import { lettering } from './art/lettering';
import { BLUE, CREAM, INK, RED, SKY, YELLOW, ORANGE } from './art/palette';
import { layout, type Layout } from './layout';
import { createStage, type State } from './stage';
import { strings, type Key } from './strings';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

const i18n = createI18n<Key>(strings, render);
const sound = createSound();

const panel = el('.panel');
const back = el<SVGSVGElement>('.backdrop');
const titleArt = el<SVGSVGElement>('.title');
const sloganArt = el<SVGSVGElement>('.slogan-art');
const langButton = el<HTMLButtonElement>('.lang');
const muteButton = el<HTMLButtonElement>('.mute');
const hit = el<HTMLButtonElement>('.hit');
const again = el<HTMLButtonElement>('.again');
const crashArt = el<SVGSVGElement>('.crash');
const live = el('.live');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const query = new URLSearchParams(location.search);
const seed = Number(query.get('seed')) || Math.floor(Math.random() * 2 ** 32);
let keyboard = false;

const stage = createStage({
  canvas: el<HTMLCanvasElement>('.glass'),
  kick: el('.panel'),
  sound,
  rand: seededRandom(seed),
  still: () => still.matches,
  onState: show,
  manual: query.has('manual'),
});
// filmstrips step the clock themselves
if (query.has('manual')) Object.assign(window, { smashStage: stage });

function show(state: State): void {
  panel.dataset.state = state;
  panel.dataset.shards = String(stage?.shards ?? 0);
  if (state === 'falling') live.textContent = i18n.t('broken');
  else if (state === 'ready') live.textContent = '';
  if (state === 'settled' && keyboard) again.focus({ preventScroll: true });
}

const titleFont = () => (i18n.lang === 'bn' ? "Galada, cursive" : "Shrikhand, cursive");
/** Fetch the faces in use before measuring the lettering. */
const faces = () =>
  Promise.all([
    document.fonts.load(`40px ${titleFont()}`, i18n.t('title')),
    document.fonts.load("700 16px 'Baloo Da 2'", i18n.t('other')),
  ]).catch(() => {});

let now: Layout;

function paint(): void {
  now = layout(panel.clientWidth, panel.clientHeight);
  back.setAttribute('viewBox', `0 0 ${now.w} ${now.h}`);
  back.innerHTML = backdrop(now);
  const set = panel.style;
  set.setProperty('--edge', `${now.edge}px`);
  set.setProperty('--title-y', `${now.title.y}px`);
  set.setProperty('--title-h', `${now.title.h}px`);
  set.setProperty('--bumper-h', `${now.bumper.h}px`);
  set.setProperty('--field-y', `${now.field.y0}px`);
  set.setProperty('--floor', `${now.floorY}px`);
  set.setProperty('--ledge', `${now.field.y1 - now.floorY}px`);
  stage.resize(now);
}

function paintWords(): void {
  const bn = i18n.lang === 'bn';
  const font = titleFont();
  stage.setWords(i18n.t('line2'), font);
  lettering(
    crashArt,
    [{ text: i18n.t('crash'), size: 100, top: CREAM, bottom: YELLOW }],
    { font, keyline: RED, shadow: INK, split: bn ? 0.3 : 0.34 },
    -7,
  );
  lettering(
    titleArt,
    [
      { text: i18n.t('line1'), size: 100, top: YELLOW, bottom: ORANGE },
      { text: i18n.t('line2'), size: bn ? 88 : 80, top: CREAM, bottom: SKY },
    ],
    { font, keyline: '#fff', shadow: INK, split: bn ? 0.3 : 0.34 },
    -3,
  );
  lettering(
    sloganArt,
    [{ text: i18n.t('slogan'), size: 40, top: RED, bottom: BLUE }],
    { font: "'Baloo Da 2', cursive", keyline: CREAM, shadow: YELLOW, split: 0.3, plain: true },
  );
}

function render(): void {
  for (const node of document.querySelectorAll<HTMLElement>('[data-t]')) {
    node.textContent = i18n.t(node.dataset.t as Key);
  }
  document.title = i18n.t('title');
  langButton.textContent = i18n.t('other');
  langButton.setAttribute('aria-label', i18n.t('otherLabel'));
  langButton.lang = i18n.lang === 'bn' ? 'en' : 'bn';
  muteButton.setAttribute('aria-label', i18n.t('mute'));
  hit.setAttribute('aria-label', i18n.t('hit'));
  muteButton.setAttribute('aria-pressed', String(sound.muted));
  void faces().then(() => {
    paintWords();
    document.documentElement.dataset.ready = '';
  });
}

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
  if (panel.clientWidth !== now.w || panel.clientHeight !== now.h) paint();
});

paint();
i18n.start();
show('ready');
