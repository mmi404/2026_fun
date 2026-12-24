/** Tiny language helper shared by every page. Holds no styles and no game text. */
export type Lang = 'en' | 'bn';
export type Strings<K extends string> = Record<Lang, Record<K, string>>;

export const STORAGE_KEY = 'fun2026.lang';

const isLang = (v: unknown): v is Lang => v === 'en' || v === 'bn';

export interface LangSources {
  search?: string;
  stored?: string | null;
  navigatorLang?: string;
}

/** Order: ?lang=, then the saved choice, then the browser language. */
export function pickLang({ search = '', stored, navigatorLang = '' }: LangSources): Lang {
  const fromUrl = new URLSearchParams(search).get('lang');
  if (isLang(fromUrl)) return fromUrl;
  if (isLang(stored)) return stored;
  return /^bn(-|_|$)/i.test(navigatorLang) ? 'bn' : 'en';
}

/** Storage can throw (private mode, blocked cookies); a choice is then just not remembered. */
export function readStored(getStore: () => Storage = () => localStorage): string | null {
  try {
    return getStore().getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeStored(lang: Lang, getStore: () => Storage = () => localStorage): void {
  try {
    getStore().setItem(STORAGE_KEY, lang);
  } catch {
    /* not remembered */
  }
}

/** Keeps an existing ?lang= in step with the choice, so a reload does not undo it. */
export function syncSearch(search: string, lang: Lang): string {
  const params = new URLSearchParams(search);
  if (!params.has('lang')) return search;
  params.set('lang', lang);
  return `?${params}`;
}

export function createI18n<K extends string>(strings: Strings<K>, onChange: () => void = () => {}) {
  let lang = pickLang({
    search: location.search,
    stored: readStored(),
    navigatorLang: navigator.language,
  });
  const apply = () => {
    document.documentElement.lang = lang;
    onChange();
  };
  return {
    get lang() {
      return lang;
    },
    t: (key: K) => strings[lang][key],
    set(next: Lang) {
      lang = next;
      writeStored(next);
      history.replaceState(history.state, '', location.pathname + syncSearch(location.search, next) + location.hash);
      apply();
    },
    /** Takes a suggestion (a link's language) without saving it, unless the player has a choice. */
    follow(next: Lang) {
      if (next === lang || readStored() || new URLSearchParams(location.search).has('lang')) return;
      lang = next;
      apply();
    },
    start: apply,
  };
}
