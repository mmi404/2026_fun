/**
 * Suing a friend: the form, the summons to send, and what the friend sees. Loaded only when
 * somebody taps "Sue a friend" or arrives by such a link. Player text only ever becomes text nodes.
 */
import './sue.css';
import { seededRandom, stableHash } from '../../../../shared/random';
import type { Lang } from '../../../../shared/i18n';
import type { Counter } from '../counters';
import type { Screen } from '../flow';
import { verdictIds } from '../verdict';
import { MAX_CHARGE, MAX_NAME, PREFIX, clean, decode, encode, type Summons } from './link';
import { seriousText } from './serious';
import { MESSAGES, OBJECTIONS, fill, sueStrings, type SueKey } from './strings';

/** What the page lends to this module. */
export interface Host {
  sheet: HTMLElement;
  lang(): Lang;
  /** take the link's language if the player has never chosen one */
  follow(lang: Lang): void;
  screen(): Screen;
  show(screen: Screen): void;
  judge(crime: string): string;
  /** hearing and verdict for a charge somebody else brought */
  hear(crime: string, id: string, line: (lang: Lang) => string): void;
  serious(text: string): void;
  say(text: (lang: Lang) => string): void;
  count(name: Counter, n?: number): void;
}

export interface Sue {
  /** open an empty suing screen from the opening or a verdict */
  open(): void;
  /** back or forward onto the suing screen or the summons preview */
  restore(state: 'file' | 'sent'): void;
  arrive(fragment: string): void;
  render(): void;
}

const underline = `<svg class="underline" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8C40 4 86 9 122 6s56-2 74-1M14 12c46-4 100-1 150-5"/></svg>`;

const arrow = `<svg class="arrow" viewBox="0 0 56 30" aria-hidden="true"><path d="M3 19C16 9 32 9 50 15M50 15L39 5M50 15L37 22"/></svg>`;

const note = (cls: string, key: SueKey) =>
  `<button type="button" class="margin-note ${cls}"><span data-s="${key}"></span>${underline}</button>`;

const markup = `
<div class="witness suing">
  <h2 data-s="sueTitle" tabindex="-1"></h2>
  <div class="parties">
    <label><span data-s="friend"></span><input id="friend" maxlength="${MAX_NAME}" autocomplete="off" enterkeyhint="next"></label>
    <label><span data-s="you"></span><input id="from" maxlength="${MAX_NAME}" autocomplete="off" enterkeyhint="next"></label>
  </div>
  <label for="deed" data-s="did"></label>
  <textarea id="deed" rows="3" maxlength="${MAX_CHARGE}" enterkeyhint="done" autocomplete="off"></textarea>
  <p class="paper" role="status"></p>
  <div class="examples" role="group">
    <span class="examples-label" data-s="borrow"></span>
    <button type="button" class="example" data-s="charge1"></button>
    <button type="button" class="example" data-s="charge2"></button>
    <button type="button" class="example" data-s="charge3"></button>
  </div>
  ${note('file', 'file')}
</div>
<div class="sent">
  <h2 data-s="ready" tabindex="-1"></h2>
  <div class="slip">
    <p class="to"></p>
    <p class="slip-sued" data-s="sued"></p>
    <p class="slip-charge"></p>
    <p class="slip-by"></p>
  </div>
  ${note('send', 'send')}
  <p class="status" role="status"></p>
  <textarea class="link" rows="2" readonly hidden spellcheck="false"></textarea>
  <button type="button" class="quiet change" data-s="change"></button>
</div>
<div class="summons">
  <p class="round"></p>
  <h2 tabindex="-1"><span class="name"></span> <span class="sued" data-s="sued"></span></h2>
  <div class="deed slip">
    <p><span class="deed-label" data-s="chargeIs"></span> <q class="deed-text"></q></p>
    <p class="by"></p>
  </div>
  <button type="button" class="margin-note plead"><span data-s="plead"></span>${underline}${arrow}</button>
  <div class="others">
    <button type="button" class="quiet innocent" data-s="innocent"></button>
    <button type="button" class="quiet counter" data-s="counter"></button>
  </div>
  <p class="joke" data-s="joke"></p>
</div>
<div class="objection">
  <h2 data-s="objection" tabindex="-1"></h2>
  <p class="retort"></p>
</div>`;

export function createSue(host: Host): Sue {
  const { sheet } = host;
  sheet.querySelector('.sr')!.insertAdjacentHTML('beforebegin', markup);
  // the judge's finger, spelled out
  sheet.querySelector('.court')!.insertAdjacentHTML('beforeend', '<p class="yes-you" data-s="yesYou"></p>');
  const el = <T extends Element = HTMLElement>(selector: string) => sheet.querySelector<T>(selector)!;
  const friend = el<HTMLInputElement>('#friend');
  const from = el<HTMLInputElement>('#from');
  const deed = el<HTMLTextAreaElement>('#deed');
  const linkBox = el<HTMLTextAreaElement>('.link');
  const t = (key: SueKey, lang = host.lang()) => sueStrings[lang][key];

  /** the case the player received */
  let received: Summons | undefined;
  /** the case the player is about to send */
  let draft: Summons | undefined;
  let depth = 0;
  let status: SueKey | undefined;
  let timer = 0;

  const byName = (name: string, lang = host.lang()) => name || t('concerned', lang);

  /** The name is the headline: as large as it goes on one line, then allowed to break. */
  function fitName(node: HTMLElement, largest: number): void {
    node.style.whiteSpace = 'nowrap';
    let size = largest;
    node.style.fontSize = `${size}px`;
    while (size > 30 && node.scrollWidth > node.clientWidth) node.style.fontSize = `${(size -= 3)}px`;
    node.style.whiteSpace = '';
  }

  function render(): void {
    for (const node of sheet.querySelectorAll<HTMLElement>('[data-s]')) node.textContent = t(node.dataset.s as SueKey);
    deed.placeholder = t('placeholder');
    countPaper();
    if (draft) {
      el('.to').textContent = `${draft.friend},`;
      el('.slip-charge').textContent = `“${draft.charge}”`;
      el('.slip-by').textContent = fill(t('by'), byName(draft.from));
      el('.status').textContent = status ? fill(t(status), draft.friend) : '';
    }
    if (received) {
      el('.summons .name').textContent = `${received.friend},`;
      el('.by').textContent = fill(t('by'), byName(received.from));
      el('.round').textContent = received.depth ? fill(t('round'), received.depth.toLocaleString(host.lang() === 'bn' ? 'bn-BD' : 'en')) : '';
      el('.deed-text').textContent = received.charge;
      el('.retort').textContent = t(OBJECTIONS[pick(received.charge, OBJECTIONS.length)]!);
      if (host.screen() === 'summons') fitName(el('.summons .name'), 68);
    }
  }

  const pick = (seed: string, length: number) => Math.floor(seededRandom(stableHash(seed))() * length);

  function countPaper(): void {
    el('.suing .paper').textContent = deed.value.length >= MAX_CHARGE - 25 ? `${deed.value.length}/${MAX_CHARGE}` : '';
  }

  function show(screen: Screen): void {
    clearTimeout(timer);
    host.show(screen);
    render();
  }

  function form(): void {
    status = undefined;
    linkBox.hidden = true;
    show('suing');
    el('.suing h2').focus({ preventScroll: true });
  }

  function startSuit(friendName: string, fromName: string, round: number): void {
    friend.value = friendName;
    from.value = fromName;
    deed.value = '';
    depth = round;
    draft = undefined;
    // the address no longer carries the case that was received
    history.pushState({ sue: 'file' }, '', location.pathname + location.search);
    form();
  }

  function file(): void {
    if (host.screen() !== 'suing') return;
    const accused = clean(friend.value, MAX_NAME);
    const plaintiff = clean(from.value, MAX_NAME);
    const charge = clean(deed.value, MAX_CHARGE);
    if (!accused || !charge) {
      host.say((lang) => t(accused ? 'noCharge' : 'noName', lang));
      (accused ? deed : friend).focus();
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur();
    const serious = seriousText(charge, accused, plaintiff);
    if (serious) {
      draft = undefined;
      host.serious(serious);
      return;
    }
    draft = { lang: host.lang(), friend: accused, from: plaintiff, charge, id: host.judge(charge), depth };
    status = undefined;
    history.pushState({ sue: 'sent' }, '', location.pathname + location.search);
    show('sent');
    el('.sent h2').focus({ preventScroll: true });
  }

  const address = () => `${location.origin}${location.pathname}${encode({ ...draft!, lang: host.lang() })}`;

  /** Nothing is awaited before share(): the tap is still warm. */
  function send(): void {
    if (!draft) return;
    const url = address();
    const text = fill(t(MESSAGES[pick(draft.charge, MESSAGES.length)]!), draft.friend);
    const title = host.lang() === 'bn' ? 'কাঠগড়ায় ২০২৬' : '2026 on Trial';
    host.count('suits');
    if (typeof navigator.share !== 'function') return void copy(text, url);
    navigator.share({ title, text, url }).catch((error: unknown) => {
      // closing the share sheet is a choice, not a failure
      if ((error as Error)?.name !== 'AbortError') void copy(text, url);
      else host.count('suits', -1);
    });
  }

  async function copy(text: string, url: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      status = 'copied';
      linkBox.hidden = true;
      render();
    } catch {
      status = 'manual';
      linkBox.value = url;
      linkBox.hidden = false;
      render();
      linkBox.focus();
      linkBox.select();
    }
  }

  const lineFor = (summons: Summons) => (lang: Lang) => fill(t('suedBy', lang), byName(summons.from, lang));

  function plead(): void {
    if (!received) return;
    history.pushState({ sue: 'trial' }, '');
    host.hear(received.charge, received.id, lineFor(received));
  }

  function object(): void {
    if (!received) return;
    history.pushState({ sue: 'trial' }, '');
    show('objection');
    sheet.classList.add('eyebrow');
    el('.objection h2').focus({ preventScroll: true });
    el('.sr').textContent = `${t('objection')} ${el('.retort').textContent}`;
    timer = window.setTimeout(overruled, 3200);
  }

  function overruled(): void {
    clearTimeout(timer);
    if (host.screen() !== 'objection' || !received) return;
    host.hear(received.charge, received.id, lineFor(received));
  }

  function arrive(fragment: string): void {
    clearTimeout(timer);
    const summons = decode(fragment, verdictIds);
    const serious = summons && seriousText(summons.charge, summons.friend, summons.from);
    if (!summons || serious) {
      received = undefined;
      history.replaceState(null, '', location.pathname + location.search);
      show('start');
      // a damaged link is admitted; a heavy one is quietly left unread
      if (!summons && fragment.startsWith(PREFIX)) {
        sheet.classList.add('soaked');
        host.say((lang) => t('wet', lang));
      }
      return;
    }
    received = summons;
    host.count('summons');
    host.follow(summons.lang);
    show('summons');
    el('.summons h2').focus({ preventScroll: true });
    // the fonts may arrive after the words
    void document.fonts.ready.then(() => host.screen() === 'summons' && fitName(el('.summons .name'), 68));
  }

  el('.file').addEventListener('click', file);
  el('.send').addEventListener('click', send);
  el('.change').addEventListener('click', () => history.back());
  el('.plead').addEventListener('click', plead);
  el('.innocent').addEventListener('click', object);
  el('.counter').addEventListener('click', () => {
    if (received) startSuit(received.from, received.friend, Math.min(255, received.depth + 1));
  });
  linkBox.addEventListener('focus', () => linkBox.select());
  deed.addEventListener('input', countPaper);
  for (const input of [friend, from, deed]) {
    input.addEventListener('input', () => el('.quip').classList.remove('on'));
    input.addEventListener('keydown', (event: Event) => {
      const key = event as KeyboardEvent;
      if (key.key !== 'Enter' || key.shiftKey || key.isComposing) return;
      key.preventDefault();
      if (input === friend) from.focus();
      else if (input === from) deed.focus();
      else file();
    });
  }
  for (const example of sheet.querySelectorAll<HTMLElement>('.suing .example')) {
    example.addEventListener('click', () => {
      deed.value = example.textContent ?? '';
      countPaper();
      el('.quip').classList.remove('on');
    });
  }
  // a tap or a key gets past the objection
  sheet.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('button')) overruled();
  });
  addEventListener('keydown', (event) => {
    // Enter on a button (the language switch) is meant for the button
    if (event.key === 'Escape' || (event.key === 'Enter' && !(event.target as Element).closest('button'))) overruled();
  });

  return {
    open() {
      const verdict = host.screen() === 'verdict';
      if (verdict) history.replaceState({ ...history.state, verdict: true }, '');
      // whoever was sued signs the next suit with the same name
      startSuit('', (verdict && received?.friend) || from.value, 0);
    },
    restore(state) {
      if (state === 'sent' && draft) {
        status = undefined;
        linkBox.hidden = true;
        show('sent');
      } else form();
    },
    arrive,
    render,
  };
}
