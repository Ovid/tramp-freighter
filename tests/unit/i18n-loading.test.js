import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ES from '@i18n/locales/es/index.js';
import FR from '@i18n/locales/fr/index.js';

import { LANGUAGE_TIMEOUT_MS } from '@components/ui-config.js';

const STORED = 'trampFreighterLocale';

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** The language module as the game first loads it: only English is there. */
async function fresh() {
  vi.resetModules();
  const { CATALOG_LOADERS } = await import('@i18n/catalog-loaders.js');
  return { CATALOG_LOADERS, ...(await import('@i18n/index.js')) };
}

/** As fresh(), with each download held until the test ends it */
async function freshHeld() {
  const i18n = await fresh();
  const es = deferred();
  const fr = deferred();
  vi.spyOn(i18n.CATALOG_LOADERS, 'es').mockReturnValue(es.promise);
  vi.spyOn(i18n.CATALOG_LOADERS, 'fr').mockReturnValue(fr.promise);
  return { ...i18n, es, fr };
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('at startup', () => {
  it('starts in the stored language once its catalog arrives', async () => {
    localStorage.setItem(STORED, 'fr');
    const { getLocale, initLocale, t } = await fresh();
    expect(getLocale()).toBe('en');
    await initLocale();
    expect(getLocale()).toBe('fr');
    expect(t('common.ok')).toBe(FR['common.ok']);
  });

  it('starts in English when the download fails, and keeps the stored choice', async () => {
    localStorage.setItem(STORED, 'fr');
    const { getLocale, initLocale, fr } = await freshHeld();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fr.reject(new Error('offline'));
    await initLocale();
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem(STORED)).toBe('fr');
    expect(console.warn).toHaveBeenCalledTimes(1);
  });

  it('starts in English when the download stalls, and keeps the stored choice', async () => {
    localStorage.setItem(STORED, 'fr');
    const { getLocale, initLocale, setLocale, fr } = await freshHeld();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.useFakeTimers();
    const started = vi.fn();
    initLocale().then(started);

    await vi.advanceTimersByTimeAsync(LANGUAGE_TIMEOUT_MS - 1);
    expect(started).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(started).toHaveBeenCalled();
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem(STORED)).toBe('fr');

    // Arriving late, it doesn't switch a game in play, but is there to pick
    fr.resolve({ default: FR });
    await vi.advanceTimersByTimeAsync(0);
    expect(getLocale()).toBe('en');
    expect(setLocale('fr')).toBeUndefined();
    expect(getLocale()).toBe('fr');
  });

  it('leaves no timer behind once the language has arrived', async () => {
    localStorage.setItem(STORED, 'fr');
    const { initLocale, fr } = await freshHeld();
    vi.useFakeTimers();
    fr.resolve({ default: FR });
    await initLocale();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not store the browser's language, which the player never chose", async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-CA']);
    const { getLocale, initLocale } = await fresh();
    await initLocale();
    expect(getLocale()).toBe('fr');
    expect(localStorage.getItem(STORED)).toBeNull();
  });
});

describe('a switch', () => {
  let i18n, getLocale, setLocale, es, fr;
  beforeEach(async () => {
    i18n = await freshHeld();
    ({ getLocale, setLocale, es, fr } = i18n);
  });

  it('keeps the language until the new one arrives', async () => {
    const switching = setLocale('es');
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem(STORED)).toBeNull();
    es.resolve({ default: ES });
    await switching;
    expect(getLocale()).toBe('es');
    expect(localStorage.getItem(STORED)).toBe('es');
  });

  it('happens at once for a language already loaded', async () => {
    es.resolve({ default: ES });
    await setLocale('es');
    setLocale('en');
    expect(setLocale('es')).toBeUndefined();
    expect(getLocale()).toBe('es');
  });

  it('the last of two quick switches wins, whichever arrives last', async () => {
    const first = setLocale('es');
    const second = setLocale('fr');
    fr.resolve({ default: FR });
    await second;
    es.resolve({ default: ES });
    await first;
    expect(getLocale()).toBe('fr');
  });

  it('going back to the current language cancels it', async () => {
    const pending = setLocale('es');
    setLocale('en');
    es.resolve({ default: ES });
    await pending;
    expect(getLocale()).toBe('en');
  });

  it('that fails rejects and changes nothing', async () => {
    const pending = setLocale('es');
    es.reject(new Error('offline'));
    await expect(pending).rejects.toThrow('offline');
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem(STORED)).toBeNull();
  });

  it('that stalls rejects, and the language is there to pick once it arrives', async () => {
    vi.useFakeTimers();
    const failed = vi.fn();
    setLocale('es').catch(failed);

    await vi.advanceTimersByTimeAsync(LANGUAGE_TIMEOUT_MS - 1);
    expect(failed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(failed).toHaveBeenCalledTimes(1);

    // The player has been told it failed, so arriving late it doesn't switch
    es.resolve({ default: ES });
    await vi.advanceTimersByTimeAsync(0);
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem(STORED)).toBeNull();
    expect(setLocale('es')).toBeUndefined();
    expect(getLocale()).toBe('es');
  });

  it('that fails after the player moved on stays quiet', async () => {
    const pending = setLocale('es');
    setLocale('en');
    es.reject(new Error('offline'));
    await expect(pending).resolves.toBeUndefined();
  });

  it('that fails is reported once, however often the player picked it', async () => {
    const picks = [setLocale('es'), setLocale('fr'), setLocale('es')];
    es.reject(new Error('offline'));
    fr.reject(new Error('offline'));
    const outcomes = await Promise.allSettled(picks);
    expect(outcomes.map(({ status }) => status)).toEqual([
      'fulfilled',
      'fulfilled',
      'rejected',
    ]);
  });

  it('can be tried again after a failure', async () => {
    vi.mocked(i18n.CATALOG_LOADERS.es)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ default: ES });
    await expect(setLocale('es')).rejects.toThrow('offline');
    await setLocale('es');
    expect(getLocale()).toBe('es');
  });
});

it('refuses to translate into a language that has not arrived', async () => {
  const { translatorFor } = await fresh();
  // The English would be kept as that language's message after it arrives
  expect(() => translatorFor('es')('common.ok')).toThrow(
    'Language not loaded: es'
  );
});
