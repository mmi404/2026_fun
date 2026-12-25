import '@fontsource/pirata-one/400.css';
import '@fontsource/old-standard-tt/400.css';
import '@fontsource/old-standard-tt/400-italic.css';
import '@fontsource/tiro-bangla/400.css';
import './style.css';
import { createI18n, type Lang } from '../../../shared/i18n';
import { showMaker } from '../../../shared/maker';
import { createSound } from '../../../shared/sound';
import { siteAddress } from '../../../shared/site';
import { fillCard, fitCard } from './card';
import { canonical } from './flowers/client';
import { borderWidth, season } from './mourning';
import { cards, keep, random, type OwnCard } from './own';
import { createTribute, tally } from './tribute';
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
const sheet = el<HTMLFormElement>('.particulars');
const blank = el<HTMLTextAreaElement>('#resolution');
const themeColour = el<HTMLMetaElement>('meta[name="theme-color"]');
const emboss = el('.emboss');
emboss.innerHTML = embossSvg();
// visitors' flowers lie within the ornament's own room, so they can never cover a word
emboss.insertAdjacentHTML('beforeend', '<span class="laid" aria-hidden="true"></span>');

const SPECIMEN_NAME: Record<Lang, string> = { en: 'Wake up at 5am', bn: 'ভোর ৫টায় ওঠা' };

interface CardState {
  view: 'card';
  text: string;
  id?: string;
  confirmed: boolean;
  salt?: string;
  /** someone else's card */
  received?: boolean;
  /** our own card, already sent once: its flowers may be looked at */
  returned?: boolean;
}

/** What the player has in hand. Only `card` ever holds a joke, and only after fate() allows it. */
type State =
  | { view: 'specimen' }
  | { view: 'form'; warn?: Key }
  | { view: 'ask'; text: string }
  | { view: 'note'; kind: NoteKind | 'broken'; arrived?: boolean }
  | { view: 'earlier' }
  | { view: 'choose'; from: CardState }
  | CardState;

let state: State = { view: 'specimen' };
let stopPressing = () => {};

const sound = createSound();
let link = '';
let picture: File | undefined;
let ready: Promise<File | undefined> | undefined;
const i18n = createI18n<Key>(strings, render);
const tribute = createTribute(i18n, () => {
  refit();
  if (state.view === 'choose') {
    // a flower has been laid: back to the card
    if (laying) return go(state.from);
    tribute.offer();
  }
});
let laying = false;

function refit(): void {
  if (!card.hidden) fitCard(card);
}

function render(): void {
  const lang = i18n.lang;
  const funereal = state.view !== 'note' && state.view !== 'ask';
  document.title = funereal ? i18n.t('title') : 'Goodbye 2026';
  for (const node of document.querySelectorAll<HTMLElement>('[data-s]')) node.textContent = i18n.t(node.dataset.s as Key);
  showMaker(i18n.lang);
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
  el('.choose').hidden = state.view !== 'choose';
  el('.earlier-sheet').hidden = state.view !== 'earlier';
  if (state.view !== 'card') el('.book').hidden = true;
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
  const specimen = state.view === 'specimen';
  const kept = specimen ? cards() : [];
  el('.earlier').hidden = !kept.length;
  el('.earlier').textContent = i18n.t('earlier').replace('{n}', lang === 'bn' ? '০১২৩৪৫৬৭৮৯'[kept.length]! : String(kept.length));
  el('.season').textContent = specimen ? i18n.t(season()) : '';
  if (specimen) show({ view: 'card', text: 'Wake up at 5am', id: 'sleep-1', confirmed: true }, SPECIMEN_NAME[lang]);
  if (state.view === 'card') show(state);
  if (state.view === 'earlier') renderEarlier();
  if (state.view === 'choose') tribute.choose();
  else if (state.view !== 'card') tribute.show(undefined);
  // the foot may have gained or lost a line since the words were fitted
  refit();
}

/** The cards made on this device, each screened again before it is named. */
function renderEarlier(): void {
  el('.kept').replaceChildren(
    ...cards().flatMap((kept) => {
      const result = fate(kept.text, i18n.lang, kept.id, kept.confirmed);
      if (result.kind !== 'fate') return [];
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const name = document.createElement('span');
      name.textContent = result.name;
      const died = document.createElement('small');
      died.textContent = `${i18n.t('died')}: ${result.diedText}`;
      button.append(name, died);
      button.addEventListener('click', () => go(reopen(kept)));
      item.append(button);
      return item;
    }),
  );
}

const reopen = ({ text, id, confirmed, salt, shared }: OwnCard): CardState => ({ view: 'card', text, id, confirmed, salt, returned: shared });

function show({ text, id, confirmed, salt, received, returned }: CardState, name?: string): void {
  const specimen = state.view === 'specimen';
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
  card.style.setProperty('--w', String(specimen ? 1 : borderWidth(result.died)));
  fillCard(card, shown);
  tribute.show(
    !specimen && (received || returned)
      ? { card: canonical({ text: result.name, id: result.id, salt }), received: !!received }
      : undefined,
  );
  if (specimen || received) return;
  const lang = i18n.lang;
  const fragment = encode({ lang, text: result.name, id: result.id, confirmed: true, salt });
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

const invited = new Set<string>();

/** A friend's link: a card only if the words pass the same screening they passed for the sender. */
function arrive(): boolean {
  if (!location.hash.startsWith(PREFIX)) return false;
  const funeral = decode(location.hash);
  const result = funeral && fate(funeral.text, funeral.lang, funeral.id, funeral.confirmed);
  if (funeral && result?.kind === 'fate') {
    const link = canonical(funeral);
    const own = cards().find((c) => canonical(c) === link);
    if (own) {
      // the sender, back by way of their own link
      keep({ ...own, shared: true });
      state = { ...reopen(own), returned: true };
    } else {
      state = { view: 'card', ...funeral, received: true };
      if (!invited.has(link)) tally.add('invited');
      invited.add(link);
    }
  }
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
  if (location.hash && next.view !== 'choose' && !(next.view === 'card' && next.received)) history.replaceState(history.state, '', location.pathname + location.search);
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
  const made = cards().find((c) => c.text === result.name && c.id === result.id);
  const own = { text: result.name, id: result.id, confirmed: true, salt: made?.salt ?? random(6), shared: !!made?.shared };
  keep(own);
  tally.add('made');
  go({ view: 'card', text, id: result.id, confirmed, salt: own.salt, returned: own.shared });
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
/** The link has left our hands: from the next visit its flowers may be looked at. */
function shared(): void {
  if (state.view !== 'card') return;
  const { salt } = state;
  const own = cards().find((c) => c.salt === salt);
  if (!own) return;
  if (!own.shared) tally.add('shared');
  keep({ ...own, shared: true });
}

el('.send').addEventListener('click', () => {
  // counted before the share sheet hides the page, which is when the numbers leave
  shared();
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
el('.copy').addEventListener('click', () => {
  shared();
  void copyLink('copied');
});
el('.earlier').addEventListener('click', () => go({ view: 'earlier' }));
el('.lay').addEventListener('click', () => state.view === 'card' && go({ view: 'choose', from: state }));
el<HTMLFormElement>('.choose').addEventListener('submit', (event) => {
  event.preventDefault();
  laying = true;
  void tribute.lay().finally(() => (laying = false));
});
for (const back of document.querySelectorAll<HTMLElement>('.back')) {
  back.addEventListener('click', () => go(state.view === 'choose' ? state.from : { view: 'specimen' }));
}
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
