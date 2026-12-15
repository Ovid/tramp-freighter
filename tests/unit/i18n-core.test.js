import { describe, expect, it, vi } from 'vitest';

import { getLocale, keyOf, setLocale, subscribe, t } from '@i18n/index.js';

describe('t', () => {
  it('formats the English message', () => {
    expect(t('title.subtitle')).toBe('Sol Sector Trading Simulation');
  });

  it('formats in the active language', () => {
    setLocale('fr');
    expect(t('title.subtitle')).toBe('Simulation commerciale du secteur Sol');
  });

  it('stores the choice and reports it', () => {
    setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(localStorage.getItem('trampFreighterLocale')).toBe('fr');
  });

  it('rejects an unknown language', () => {
    expect(() => setLocale('xx')).toThrow('Unknown locale: xx');
  });

  it('throws on a key English lacks', () => {
    expect(() => t(keyOf('star', 'nowhere'))).toThrow('No English message');
  });

  it('notifies subscribers on a switch, not on the same language', () => {
    const calls = [];
    const off = subscribe(() => calls.push(getLocale()));
    setLocale('en');
    setLocale('fr');
    off();
    setLocale('en');
    expect(calls).toEqual(['fr']);
  });

  it('starts in the stored language, and in English for an unknown one', async () => {
    localStorage.setItem('trampFreighterLocale', 'fr');
    vi.resetModules();
    expect((await import('@i18n/index.js')).getLocale()).toBe('fr');
    localStorage.setItem('trampFreighterLocale', 'klingon');
    vi.resetModules();
    expect((await import('@i18n/index.js')).getLocale()).toBe('en');
  });

  it('switches even when the browser refuses to store the choice', () => {
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    setLocale('fr');
    expect(getLocale()).toBe('fr');
    vi.mocked(localStorage.setItem).mockRestore();
  });
});
