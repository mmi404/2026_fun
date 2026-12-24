import { describe, expect, it } from 'vitest';
import { pickLang, readStored, syncSearch, writeStored } from './i18n';

describe('pickLang', () => {
  it('prefers ?lang= over storage and browser', () => {
    expect(pickLang({ search: '?lang=bn', stored: 'en', navigatorLang: 'en-US' })).toBe('bn');
  });
  it('then the stored choice', () => {
    expect(pickLang({ stored: 'en', navigatorLang: 'bn-BD' })).toBe('en');
  });
  it('then the browser language', () => {
    expect(pickLang({ navigatorLang: 'bn-BD' })).toBe('bn');
    expect(pickLang({ navigatorLang: 'fr-FR' })).toBe('en');
    expect(pickLang({})).toBe('en');
  });
  it('ignores unknown values', () => {
    expect(pickLang({ search: '?lang=xx', stored: 'zz', navigatorLang: 'bn' })).toBe('bn');
  });
});

describe('storage', () => {
  const broken = (): Storage => {
    throw new Error('SecurityError');
  };
  it('does not crash when storage fails', () => {
    expect(readStored(broken)).toBeNull();
    expect(() => writeStored('bn', broken)).not.toThrow();
  });
});

describe('syncSearch', () => {
  it('updates an existing lang and keeps other parameters', () => {
    expect(syncSearch('?lang=en&x=1', 'bn')).toBe('?lang=bn&x=1');
  });
  it('adds nothing when there was none', () => {
    expect(syncSearch('?x=1', 'bn')).toBe('?x=1');
  });
});
