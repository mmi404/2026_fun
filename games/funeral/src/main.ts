import '@fontsource/pirata-one/400.css';
import '@fontsource/old-standard-tt/400.css';
import '@fontsource/old-standard-tt/400-italic.css';
import '@fontsource/tiro-bangla/400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { createSound } from '../../../shared/sound';
import { siteAddress } from '../../../shared/site';
import { fillCard, fitCard } from './card';
import { embossSvg } from './emboss';
import { fate, MAX_NAME, NOTES, screen, type NoteKind } from './fate';
import { decode, encode, PREFIX } from './link';
import type { PictureText } from './picture';
import { press, stillness, toll } from './service';
import { copy, save, send } from './share';
import { EXAMPLES, strings, type Key } from './strings';

/** More than this is not a resolution; the card could not say what it was. */
const MAX_INPUT = 300;

const el = <T extends Element = HTMLElement>(selector: string): T => {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
};

const card = el('.card');
const sheet = el<HTMLFormElement>('.sheet');
const blank = el<HTMLTextAreaElement>('#resolution');
const themeColour = el<HTMLMetaElement>('meta[name="theme-color"]');
const emboss = el('.emboss');
emboss.innerHTML = embossSvg();

const SPECIMEN_NAME: Record<Lang, string> = { en: 'Wake up at 5am', bn: 'ভোর ৫টায় ওঠা' };

/** What the player has in hand. Only `card` ever holds a joke, and only after fate() allows it. */
type State =
  | { view: 'specimen' }
  | { view: 'form'; warn?: Key }
  | { view: 'ask'; text: string }
  | { view: 'note'; kind: NoteKind | 'broken'; arrived?: boolean }
  | { view: 'card'; text: string; id?: string; confirmed: boolean; received?: boolean };

let state: State = { view: 'specimen' };
let stopPressing = () => {};

const sound = createSound();
let link = '';
let picture: File | undefined;
let ready: Promise<File | undefined> | undefined;
const i18n = createI18n<Key>(strings, render);

function render(): void {
  const lang = i18n.lang;
  const funereal = state.view === 'specimen' || state.view === 'form' || state.view === 'card';
  document.title = funereal ? i18n.t('title') : 'Goodbye 2026';
  for (const node of document.querySelectorAll<HTMLElement>('[data-s]')) node.textContent = i18n.t(node.dataset.s as Key);
  emboss.setAttribute('aria-label', i18n.t('ornament'));
  for (const button of document.querySelectorAll<HTMLElement>('.lang button')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  }
  renderMute();

  el('.ground').dataset.view = state.view === 'specimen' ? 'card' : state.view;
  themeColour.content = funereal ? '#34302c' : '#fbf7ef';
  const onCard = state.view === 'specimen' || state.view === 'card';
  card.hidden = !onCard;
  sheet.hidden = state.view !== 'form';
  el('.note').hidden = state.view !== 'note';
  el('.ask').hidden = state.view !== 'ask';
  el('.foot').hidden = !onCard;
  const received = state.view === 'card' && !!state.received;
  const mine = state.view === 'card' && !state.received;
  el('.arrange').hidden = state.view !== 'specimen';
  el('.own').hidden = !received;
  for (const node of document.querySelectorAll<HTMLElement>('.send, .save, .copy, .again')) node.hidden = !mine;
  el('.status').textContent = '';
  el('.address').hidden = true;
  if (received) el('.opening').textContent = i18n.t('invited');
  if (state.view === 'note') {
    el('.note-text').textContent = state.kind === 'broken' ? i18n.t('broken') : NOTES[state.kind][lang];
    el('.rewrite').textContent = i18n.t(state.arrived ? 'own' : 'rewrite');
  } else el('.note-text').textContent = '';
  picture = undefined;
  ready = undefined;

  if (state.view === 'form') renderForm();
  if (state.view === 'specimen') show('Wake up at 5am', 'sleep-1', true, SPECIMEN_NAME[lang]);
  if (state.view === 'card') show(state.text, state.id, state.confirmed);
}

function show(text: string, id: string | undefined, confirmed: boolean, name?: string): void {
  const result = fate(text, i18n.lang, id, confirmed);
  if (result.kind !== 'fate') return;
  const shown = {
    name: name ?? result.name,
    born: result.bornText,
    died: result.diedText,
    cause: result.cause,
    epitaph: result.epitaph,
    survivedBy: result.survivedBy,
  };
  fillCard(card, shown);
  if (state.view !== 'card' || state.received) return;
  const lang = i18n.lang;
  const fragment = encode({ lang, text: result.name, id: result.id, confirmed: true });
  link = `${location.origin}${location.pathname}${fragment}`;
  prepare({
    lang,
    opening: i18n.t('opening'),
    name: shown.name,
    bornLabel: i18n.t('born'),
    born: shown.born,
    diedLabel: i18n.t('died'),
    died: shown.died,
    causeLabel: i18n.t('cause'),
    cause: shown.cause,
    epitaph: shown.epitaph,
    survivedLabel: i18n.t('survived'),
    survived: shown.survivedBy,
    address: siteAddress('/funeral'),
  });
}

/** The picture is made as soon as the card is, so that the tap on "send" finds it waiting. */
function prepare(text: PictureText): void {
  const mine = (ready = import('./picture')
    .then(({ makePicture }) => makePicture(text))
    .then(
      (file) => {
        if (ready === mine) picture = file;
        return file;
      },
      () => undefined,
    ));
}

const say = (key: Key) => (el('.status').textContent = i18n.t(key));

/** When the clipboard is closed to us the link is shown, selected, for copying by hand. */
async function copyLink(done: Key): Promise<void> {
  if (await copy(link)) return void say(done);
  const address = el<HTMLInputElement>('.address');
  address.value = link;
  address.hidden = false;
  address.select();
}

/** A friend's link: a card only if the words pass the same screening they passed for the sender. */
function arrive(): boolean {
  if (!location.hash.startsWith(PREFIX)) return false;
  const funeral = decode(location.hash);
  const result = funeral && fate(funeral.text, funeral.lang, funeral.id, funeral.confirmed);
  if (funeral && result?.kind === 'fate') state = { view: 'card', ...funeral, received: true };
  // words that call for care are answered with it; anything else gets a page that says nothing of them
  else state = { view: 'note', kind: result?.kind === 'care' ? 'care' : 'broken', arrived: true };
  if (funeral) i18n.follow(funeral.lang);
  return true;
}

function renderMute(): void {
  const button = el('.mute');
  button.textContent = i18n.t(sound.muted ? 'soundOff' : 'soundOn');
  button.setAttribute('aria-pressed', String(!sound.muted));
}

function renderForm(): void {
  const length = [...blank.value.trim()].length;
  const warn = (state.view === 'form' && state.warn) || (length > MAX_NAME ? 'firstOnly' : undefined);
  el('.warn').textContent = warn ? i18n.t(warn) : '';
  const list = el('.examples ul');
  list.replaceChildren(
    ...EXAMPLES[i18n.lang].map((example) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = example;
      button.addEventListener('click', () => {
        blank.value = example;
        go({ view: 'form' });
        el<HTMLButtonElement>('.proceed').focus();
      });
      item.append(button);
      return item;
    }),
  );
}

function go(next: State): void {
  stopPressing();
  state = next;
  // a friend's address is left behind as soon as the reader starts on their own
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  render();
  if (next.view !== 'form') scrollTo(0, 0);
}

/**
 * Called inside a tap. Decides what the words get: a warning on the form, a kind note, the question,
 * or the service.
 */
function arrange(text: string, confirmed: boolean): void {
  sound.unlock();
  const refused = screen(text);
  if (refused === 'empty') return go({ view: 'form', warn: 'needWords' });
  if (refused !== 'care' && [...text.trim()].length > MAX_INPUT) return go({ view: 'form', warn: 'tooLong' });
  const result = fate(text, i18n.lang, undefined, confirmed);
  if (result.kind === 'ask') return go({ view: 'ask', text });
  if (result.kind !== 'fate') return go({ view: 'note', kind: result.kind });
  blank.blur();
  go({ view: 'card', text, id: result.id, confirmed });
  const still = stillness();
  toll(sound, still ? 0.05 : 0.8);
  if (!still) stopPressing = press(card);
}

sheet.addEventListener('submit', (event) => {
  event.preventDefault();
  arrange(blank.value, false);
});
blank.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  sheet.requestSubmit();
});
blank.addEventListener('input', () => go({ view: 'form' }));

el('.arrange').addEventListener('click', () => go({ view: 'form' }));
el('.again').addEventListener('click', () => {
  blank.value = '';
  go({ view: 'form' });
});
el('.own').addEventListener('click', () => {
  blank.value = '';
  go({ view: 'form' });
});
el('.send').addEventListener('click', () => {
  void send(picture, i18n.t('shareText'), link).then(async (outcome) => {
    if (outcome === 'done') return;
    const file = picture ?? (await ready);
    if (file) save(file);
    await copyLink(file ? 'savedCopied' : 'copied');
  });
});
el('.save').addEventListener('click', () => {
  void (picture ? Promise.resolve(picture) : ready)?.then((file) => {
    if (!file) return;
    save(file);
    say('saved');
  });
});
el('.copy').addEventListener('click', () => void copyLink('copied'));
el('.rewrite').addEventListener('click', () => go({ view: 'form' }));
el('.ordinary').addEventListener('click', () => state.view === 'ask' && arrange(state.text, true));
el('.heavy').addEventListener('click', () => go({ view: 'note', kind: 'care' }));
el('.mute').addEventListener('click', () => {
  sound.setMuted(!sound.muted);
  renderMute();
});
for (const button of document.querySelectorAll<HTMLElement>('.lang button')) {
  button.addEventListener('click', () => i18n.set(button.dataset.lang as Lang));
}

const refit = () => !card.hidden && fitCard(card);
addEventListener('hashchange', () => {
  stopPressing();
  if (arrive()) render();
});
arrive();
i18n.start();
// lettering changes size when the faces arrive
void document.fonts.ready.then(refit);
document.fonts.addEventListener('loadingdone', refit);
addEventListener('resize', refit);
