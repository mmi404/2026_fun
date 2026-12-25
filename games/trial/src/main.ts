import '@fontsource/atma/bengali-400.css';
import '@fontsource/atma/bengali-700.css';
import '@fontsource/reenie-beanie/latin-400.css';
import '@fontsource/tiro-bangla/bengali-400.css';
import '@fontsource/tiro-bangla/latin-400.css';
import './style.css';
import type { Words } from './card/card';
import { createI18n, type Lang } from '../../../shared/i18n';
import { showMaker } from '../../../shared/maker';
import { createSound } from '../../../shared/sound';
import { createTally } from '../../../shared/tally';
import type { Counter } from './counters';
import { TIMELINE, next, runningOut, type Screen, type Step } from './flow';
import type { Sue } from './sue';
import { accusedScene, judgeScene } from './scene';
import { strings, type Key } from './strings';

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

const i18n = createI18n<Key>(strings, render);
const sound = createSound();
const tally = createTally<Counter>('trial');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const sheet = el('.sheet');
const stage = el('.stage');
const textarea = el<HTMLTextAreaElement>('#crime');
const quip = el('.quip');
const live = el('.sr');

// The verdict bank and the noises are not needed to show the court, so they follow it.
type Engine = typeof import('./verdict');
type Noises = typeof import('./sounds');
let engine: Promise<Engine> | undefined;
let noises: Noises | undefined;
const loadEngine = () =>
  (engine ??= import('./verdict').catch((error: unknown) => {
    engine = undefined;
    throw error;
  }));
const warmUp = () => {
  loadEngine().catch(() => {});
  import('./sounds').then((module) => (noises = module), () => {});
};
const noise = (pick: (n: Noises) => (ctx: AudioContext, out: AudioNode) => void) => {
  if (noises) sound.play(pick(noises));
};

interface Confession {
  crime: string;
  id: string;
  /** set when a friend brought the charge: "sued by …" in either language */
  line?: (lang: Lang) => string;
}

let screen: Screen = 'start';
let engineModule: Engine | undefined;
let confession: Confession | undefined;
/** the verdict to come back to from the suing screen */
let lastVerdict: Confession | undefined;
let quipText: ((lang: Lang) => string) | undefined;

/* A link to a suit carries everything after "#s=". Only this check is in the first load. */
const linked = () => location.hash.startsWith('#s=');
let timers: number[] = [];

/* The share picture. It is drawn as soon as the verdict is up, so that a tap can share it at once:
   iOS refuses a share that follows slow work. */
let cardModule: Promise<typeof import('./card/card')> | undefined;
const loadCard = () =>
  (cardModule ??= import('./card/card').catch((error: unknown) => {
    cardModule = undefined;
    throw error;
  }));
let picture: File | undefined;
let drawing = 0;

function dropPicture(): void {
  drawing++;
  picture = undefined;
  sheet.classList.remove('pictured');
}

function cardContent(): Words | undefined {
  if (!confession || !engineModule) return undefined;
  const judged = engineModule.render(confession.id, confession.crime, i18n.lang);
  if (judged.kind !== 'verdict') return undefined;
  return {
    lang: i18n.lang,
    guilty: i18n.t('guilty'),
    confession: confession.crime,
    sentenceLabel: i18n.t('sentenceLabel'),
    sentence: judged.sentence,
    remark: judged.remark,
    chargeTitle: judged.chargeTitle,
    caseNumber: `${i18n.t('caseNo')} ${judged.caseNumber}`,
    invite: i18n.t('invite'),
    suedBy: confession.line?.(i18n.lang),
  };
}

function drawPicture(): void {
  dropPicture();
  const job = drawing;
  const content = cardContent();
  if (!content) return;
  const work = async () => {
    try {
      const file = await (await loadCard()).makeCard(content);
      if (job !== drawing) return;
      picture = file;
      sheet.classList.toggle('cannot-share', !canShare(file));
      sheet.classList.add('pictured');
    } catch {
      // no picture, so no notes offering one; the verdict itself stands
      if (job === drawing) raiseEyebrow('failed');
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(() => void work(), { timeout: 600 });
  else setTimeout(() => void work(), 60);
}

const canShare = (file: File) => typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [file] });

function save(file: File): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}

/** Nothing is awaited before share(): the tap is still warm. */
function share(): void {
  const file = picture;
  if (!file) return;
  // counted at the tap: the share sheet may hide the page before it answers
  tally.add('cards');
  if (!canShare(file)) return save(file);
  navigator.share({ files: [file] }).catch((error: unknown) => {
    // closing the share sheet is a choice, not a failure
    if ((error as Error)?.name !== 'AbortError') save(file);
    else tally.add('cards', -1);
  });
}

const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
const stopClock = () => {
  timers.forEach(clearTimeout);
  timers = [];
};

/** Words arrive one after another, as if being written. Always text nodes, never markup. */
function write(node: HTMLElement, text: string, label = ''): void {
  node.textContent = '';
  if (label) {
    const tag = document.createElement('b');
    tag.textContent = `${label} `;
    node.append(tag);
  }
  text.split(/(\s+)/).forEach((piece, i) => {
    if (i % 2) return node.append(piece);
    const word = document.createElement('span');
    word.textContent = piece;
    word.style.setProperty('--i', String(i / 2));
    node.append(word);
  });
}

/** Fills the ruling (or the calm reply) in the current language from the stored confession. */
function fill(): string {
  if (!confession || !engineModule) return '';
  const judged = engineModule.render(confession.id, confession.crime, i18n.lang);
  if (judged.kind === 'serious') {
    el('.message').textContent = judged.message;
    return `${i18n.t('seriousTitle')} ${judged.message}`;
  }
  write(el('.case'), `${i18n.t('caseNo')} ${judged.caseNumber}`);
  write(el('.ruling .title'), judged.chargeTitle);
  write(el('.remark'), judged.remark);
  write(el('.sentence'), judged.sentence, `${i18n.t('sentenceLabel')}:`);
  const by = confession.line ? `${confession.line(i18n.lang)}: ` : '';
  el('.crime').textContent = `${by}“${confession.crime}”`;
  el('.ruling .sue span').textContent = i18n.t(confession.line ? 'sueElse' : 'sue');
  el('.again').textContent = i18n.t(confession.line ? 'ownCrime' : 'again');
  return `${i18n.t('guilty')}. ${judged.chargeTitle}. ${judged.remark} ${i18n.t('sentenceLabel')}: ${judged.sentence}`;
}

function render(): void {
  document.title = i18n.t('pageTitle');
  for (const node of all('[data-t]')) node.textContent = i18n.t(node.dataset.t as Key);
  showMaker(i18n.lang);
  for (const button of all('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === i18n.lang));
  }
  el('.lang').setAttribute('aria-label', i18n.t('langLabel'));
  el('.mute').setAttribute('aria-label', i18n.t('mute'));
  el('.examples').setAttribute('aria-label', i18n.t('examplesLabel'));
  textarea.placeholder = i18n.t('placeholder');
  el('.scene').setAttribute('aria-label', i18n.t('sceneLabel'));
  el('.dock').setAttribute('aria-label', i18n.t('accusedLabel'));
  el('.dock title').textContent = i18n.t('accusedLabel');
  if (quipText) quip.textContent = quipText(i18n.lang);
  countPaper();
  sueModule?.render();
  const spoken = fill();
  if (spoken && (screen === 'verdict' || screen === 'serious')) live.textContent = spoken;
  if (screen === 'verdict') drawPicture();
}

function countPaper(): void {
  const { length } = textarea.value;
  el('.paper').textContent = runningOut(length) ? `${i18n.t('paper')} ${length}/${textarea.maxLength}` : '';
}

/** Moves to another screen and undoes whatever the last one was doing. */
function show(to: Screen): void {
  stopClock();
  finishOpening();
  dropPicture();
  scrollTo(0, 0);
  screen = to;
  sheet.dataset.screen = to;
  sheet.classList.remove('shake', 'struck', 'winding', 'listening', 'eyebrow', 'done', 'soaked');
  for (const node of all('[data-part]')) node.classList.remove('on');
  quip.classList.remove('on');
  quipText = undefined;
  live.textContent = '';
  const seats: Record<Screen, string> = {
    start: '.dock-area',
    confess: '.dock-slot',
    hearing: '.waiting',
    verdict: '.waiting',
    serious: '.dock-slot',
    wait: '.waiting',
    suing: '.waiting',
    sent: '.waiting',
    summons: '.waiting',
    objection: '.waiting',
  };
  el(seats[to]).append(el('.dock'));
}

const go = (step: Step, kind?: 'verdict' | 'serious') => next(screen, step, kind);

function openWitnessBox(byKeyboard: boolean): void {
  if (screen === 'start') history.pushState({ trial: true }, '');
  else history.replaceState({ trial: true }, '');
  show(screen === 'start' ? go('open') : go('again'));
  textarea.value = '';
  countPaper();
  // a new confession leaves any received case behind
  if (linked()) history.replaceState(history.state, '', location.pathname + location.search);
  // on a phone, leave the court in view until the player taps the lines
  if (byKeyboard || matchMedia('(pointer: fine)').matches) textarea.focus();
  else {
    el('.witness label').setAttribute('tabindex', '-1');
    el('.witness label').focus();
  }
}

const raiseEyebrow = (key: Key) => say((lang) => strings[lang][key]);

function say(text: (lang: Lang) => string): void {
  quipText = text;
  quip.textContent = live.textContent = text(i18n.lang);
  quip.classList.add('on');
  sheet.classList.remove('eyebrow');
  void sheet.offsetWidth;
  sheet.classList.add('eyebrow');
}

let submitting = false;
async function submit(): Promise<void> {
  if (screen !== 'confess' || submitting) return;
  const crime = textarea.value.trim().replace(/\s+/g, ' ');
  if (!crime) {
    raiseEyebrow('empty');
    textarea.focus();
    return;
  }
  submitting = true;
  try {
    engineModule = await loadEngine();
  } catch {
    raiseEyebrow('failed');
    return;
  } finally {
    submitting = false;
  }
  if (screen !== 'confess') return;
  const judged = engineModule.judge(crime, i18n.lang);
  confession = { crime, id: judged.kind === 'verdict' ? judged.id : '' };
  textarea.blur();
  show(go('submit', judged.kind));
  const spoken = fill();
  if (judged.kind === 'serious') {
    live.textContent = spoken;
    el('.calm h2').focus({ preventScroll: true });
    return;
  }
  hearing();
}

const reveal = (part: string) => el(`[data-part="${part}"]`).classList.add('on');

function hearing(): void {
  // fetch the card's drawing while the court is busy
  loadCard().then((card) => card.loadArt(), () => {});
  if (still.matches) {
    later(150, finish);
    return;
  }
  el('.skip').focus({ preventScroll: true });
  sheet.classList.add('listening');
  noise((n) => n.murmur(3.6));
  later(TIMELINE.caseNumber, () => {
    reveal('caseNumber');
    noise((n) => n.scratch(7));
  });
  later(TIMELINE.charge, () => {
    reveal('charge');
    noise((n) => n.scratch(9));
  });
  later(TIMELINE.windUp, () => sheet.classList.add('winding'));
  later(TIMELINE.strike, () => {
    sheet.classList.remove('winding');
    sheet.classList.add('struck');
    noise((n) => n.gavel);
  });
  later(TIMELINE.guilty, () => {
    sheet.classList.add('shake');
    reveal('guilty');
  });
  later(TIMELINE.remark, () => {
    reveal('remark');
    noise((n) => n.scratch(10));
  });
  later(TIMELINE.sentence, () => {
    reveal('sentence');
    noise((n) => n.scratch(10));
  });
  later(TIMELINE.done, finish);
}

/** The end of the hearing, reached by the clock or by a tap. */
function finish(): void {
  if (screen !== 'hearing') return;
  const early = !el('.guilty').classList.contains('on');
  stopClock();
  screen = go('finish');
  sheet.dataset.screen = screen;
  sheet.classList.remove('listening', 'winding');
  if (early && !still.matches) {
    sheet.classList.add('struck', 'shake');
    noise((n) => n.gavel);
  }
  sheet.classList.add('done');
  for (const node of all('[data-part]')) node.classList.add('on');
  lastVerdict = confession;
  if (!confession?.line) tally.add('confessions');
  live.textContent = fill();
  el('.guilty').focus({ preventScroll: true });
  drawPicture();
}

/** Back from the suing screen: the verdict as it was left, with nothing replayed. */
function restoreVerdict(): void {
  confession = lastVerdict;
  show('verdict');
  sheet.classList.add('done');
  for (const node of all('[data-part]')) node.classList.add('on');
  live.textContent = fill();
  el('.guilty').focus({ preventScroll: true });
  drawPicture();
}

let sueModule: Sue | undefined;
let sueLoading: Promise<Sue> | undefined;
function loadSue(): Promise<Sue> {
  return (sueLoading ??= Promise.all([import('./sue'), loadEngine()]).then(
    ([module, loaded]) => {
      engineModule = loaded;
      return (sueModule = module.createSue({
        sheet,
        lang: () => i18n.lang,
        follow: (lang) => i18n.follow(lang),
        screen: () => screen,
        show,
        judge: (crime) => {
          const judged = loaded.judge(crime, i18n.lang);
          return judged.kind === 'verdict' ? judged.id : '';
        },
        hear: (crime, id, line) => {
          warmUp();
          confession = { crime, id, line };
          show('hearing');
          fill();
          hearing();
        },
        serious: (text) => {
          confession = { crime: text, id: '' };
          show('serious');
          live.textContent = fill();
          el('.calm h2').focus({ preventScroll: true });
        },
        say,
        count: tally.add,
      }));
    },
    (error: unknown) => {
      sueLoading = undefined;
      throw error;
    },
  ));
}
const withSue = (run: (sue: Sue) => void) =>
  loadSue().then(run, () => {
    if (screen === 'wait') show('start');
    raiseEyebrow('failed');
  });

/** Fixed scatter of chalk crumbs thrown up where the gavel lands. */
function dust(): string {
  const colours = ['white', 'white', 'oxblood', 'buff', 'white', 'blue'];
  const bits = Array.from({ length: 26 }, (_, i) => {
    const angle = Math.PI * (1.02 + (i / 26) * 0.96);
    const reach = 45 + ((i * 37) % 80);
    return `<i style="--x:${Math.round(Math.cos(angle) * reach * 1.6)}px;--y:${Math.round(Math.sin(angle) * reach)}px;--s:${6 + ((i * 7) % 17)}px;--c:var(--${colours[i % colours.length]});--r:${(i * 67) % 180}deg"></i>`;
  });
  return `<div class="dust" aria-hidden="true">${bits.join('')}</div>`;
}

/* The opening: pencil lines first, then the pastel goes on. It happens once. */
let openingDone = false;
const openingTimers: number[] = [];
function finishOpening(): void {
  if (openingDone) return;
  openingDone = true;
  openingTimers.forEach(clearTimeout);
  sheet.classList.remove('opening');
  for (const node of all('.draft')) node.remove();
}

function draw(): void {
  const court = judgeScene();
  // a summons must be read at once, so the judge is already drawn
  if (still.matches || linked()) {
    stage.innerHTML = court.paint;
    openingDone = true;
    return;
  }
  sheet.classList.add('opening');
  stage.innerHTML = court.paint + court.drafts;
  for (const path of all('.draft path')) path.style.animationDelay = `${path.dataset.at}s`;
  openingTimers.push(window.setTimeout(finishOpening, 2700));
}

draw();
stage.insertAdjacentHTML('beforeend', dust());
el('.dock-area').innerHTML = accusedScene();

for (const button of all('[data-lang]')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}
const mute = el('.mute');
const showMute = () => mute.setAttribute('aria-pressed', String(sound.muted));
mute.addEventListener('click', () => {
  sound.setMuted(!sound.muted);
  showMute();
});
showMute();

for (const type of ['pointerdown', 'keydown'] as const) {
  addEventListener(type, () => {
    sound.unlock();
    finishOpening();
  }, { capture: true });
}

el('.confess').addEventListener('click', (event) => {
  warmUp();
  openWitnessBox((event as MouseEvent).detail === 0);
});
el('.again').addEventListener('click', (event) => openWitnessBox((event as MouseEvent).detail === 0));
el('.share').addEventListener('click', share);
el('.save').addEventListener('click', () => {
  if (!picture) return;
  tally.add('cards');
  save(picture);
});
for (const button of all('.sue')) button.addEventListener('click', () => void withSue((sue) => sue.open()));
el('.go-back').addEventListener('click', () => history.back());
el('.did-it').addEventListener('click', () => void submit());
textarea.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  void submit();
});
textarea.addEventListener('input', () => {
  countPaper();
  quip.classList.remove('on');
});
for (const example of all('.example')) {
  example.addEventListener('click', () => {
    textarea.value = example.textContent ?? '';
    countPaper();
    quip.classList.remove('on');
  });
}

// any tap during the hearing goes straight to the verdict
sheet.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button');
  if (!button || button.classList.contains('skip')) finish();
});
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') finish();
});

// also fires when a link is opened in a tab that is already running the game
addEventListener('popstate', () => {
  // the older address may still name the other language
  if (new URLSearchParams(location.search).has('lang')) i18n.set(i18n.lang);
  const state = history.state as { trial?: boolean; verdict?: boolean; sue?: string } | null;
  if (state?.verdict && lastVerdict) return restoreVerdict();
  if (state?.sue === 'file' || state?.sue === 'sent') {
    const to = state.sue;
    return void withSue((sue) => sue.restore(to));
  }
  if (state?.trial) return show('confess');
  if (linked()) return void withSue((sue) => sue.arrive(location.hash));
  show(go('back'));
  el('.confess').focus({ preventScroll: true });
});

/* The sheet follows the part of the screen the keyboard leaves free. */
function fit(): void {
  const height = window.visualViewport?.height ?? innerHeight;
  document.documentElement.style.setProperty('--app-h', `${height}px`);
  sheet.classList.toggle('compact', height < 500);
  if (height < 500) scrollTo(0, 0);
}
window.visualViewport?.addEventListener('resize', fit);
addEventListener('resize', fit);
fit();

history.replaceState(null, '');
if (linked()) {
  // neither the opening page nor a flash of it: the summons comes first
  screen = 'wait';
  sheet.dataset.screen = screen;
}
i18n.start();
if (linked()) void withSue((sue) => sue.arrive(location.hash));
requestAnimationFrame(() => setTimeout(warmUp, 0));
