import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CAPTAIN_FORMS,
  getCaptainForm,
  getLocale,
  inEnglish,
  LOCALES,
  setCaptainForm,
  setCaptainName,
  setLocale,
  subscribe,
  t,
  translatorFor,
  withParams,
} from '@i18n/index.js';

const FORMS_KEY = 'trampFreighterAddressForms';

/** A freshly loaded game, with whatever localStorage holds */
async function reload() {
  vi.resetModules();
  const i18n = await import('@i18n/index.js');
  await i18n.initLocale();
  return i18n;
}

/** The title in each language: neutral, masculine, feminine */
const TITLES = {
  en: ['Captain', 'Captain', 'Captain'],
  de: ['Captain', 'Captain', 'Captain'],
  es: ['Comandante', 'Capitán', 'Capitana'],
  fr: ['Capitaine', 'Capitaine', 'Capitaine'],
  id: ['Kapten', 'Kapten', 'Kapten'],
  ja: ['船長', '船長', '船長'],
  'pt-BR': ['Comandante', 'Comandante', 'Comandante'],
  ru: ['Капитан', 'Капитан', 'Капитан'],
  'zh-Hans': ['船长', '船长', '船长'],
};

/** How each language calls a captain with no name */
const titles = (lang, key = 'common.captain') =>
  CAPTAIN_FORMS.map((form) => {
    setLocale(lang);
    setCaptainForm(form);
    return t(key);
  });

describe('the captain in messages', () => {
  afterEach(() => {
    setCaptainName('');
    for (const lang of Object.keys(LOCALES)) {
      setLocale(lang);
      setCaptainForm('neutral');
    }
    setLocale('en');
  });

  it('gives every message the name, without its caller passing one', () => {
    const key = 'dialogue.chen_barnards.greeting.friendly';
    const unnamed = t(key);
    setCaptainName('Reyes');
    expect(t(key)).not.toBe(unnamed);
    expect(t(key)).toContain('Reyes');
  });

  it.each(Object.keys(LOCALES))('has a title in %s', (lang) => {
    expect(titles(lang)).toEqual(TITLES[lang]);
    // The label over the name when the ship is lost
    expect(
      titles(lang, 'shipLoss.died.captain').map((label) =>
        label.replace(/\s?[:：]$/u, '')
      )
    ).toEqual(TITLES[lang]);
  });

  it('gives components a new translator when the name or form changes', () => {
    setLocale('es');
    const calls = vi.fn();
    const off = subscribe(calls);
    const first = translatorFor('es');
    expect(translatorFor('es')).toBe(first);
    setCaptainName('Reyes');
    const second = translatorFor('es');
    expect(second).not.toBe(first);
    setCaptainForm('feminine');
    expect(translatorFor('es')).not.toBe(second);
    expect(calls).toHaveBeenCalledTimes(2);
    // The same again changes nothing
    setCaptainName('Reyes');
    setCaptainForm('feminine');
    off();
    expect(calls).toHaveBeenCalledTimes(2);
  });

  it('leaves the captain out of what inEnglish builds', () => {
    const key = 'dialogue.chen_barnards.greeting.friendly';
    const claim = inEnglish(() => t(key));
    // English has forms too, and the claim must not follow one
    setCaptainForm('feminine');
    expect(t(key)).not.toBe(claim);
    expect(inEnglish(() => t(key))).toBe(claim);
    expect(t(key)).not.toBe(claim);
    setLocale('es');
    setCaptainName('Reyes');
    setCaptainForm('feminine');
    expect(inEnglish(() => t(key))).toBe(claim);
    expect(t(key)).toContain('Reyes');
  });

  it('takes a name as text, never as ICU, a tag, or a key', () => {
    const key = 'dialogue.chen_barnards.greeting.friendly';
    for (const name of ["{x} '{", '<b>x</b>', 'common.ok', '#']) {
      setCaptainName(name);
      expect(t(key)).toContain(name);
    }
  });

  it('keeps a right-to-left name from reordering the line around it', () => {
    setCaptainName('محمد');
    expect(t('dialogue.chen_barnards.greeting.friendly')).toContain(
      '\u2068محمد\u2069'
    );
  });

  it('ends a sentence once after a name that ends in a full stop', async () => {
    const shown = (key) => t(key).replaceAll('\u2060', '');
    setCaptainName('Reyes Jr.');
    expect(shown('dialogue.rodriguez_procyon.greeting.trusted')).toContain(
      'again, Reyes Jr. Your ship'
    );
    expect(shown('dialogue.chen_barnards.greeting.friendly')).toContain(
      'Reyes Jr.!'
    );
    // An ellipsis is not the end of the sentence
    expect(
      shown('dialogue.tanaka_barnards.greeting.line.stage3Claimed')
    ).toContain('Reyes Jr...."');
    // Chinese ends in a different mark, so both stay
    await setLocale('zh-Hans');
    expect(shown('dialogue.rodriguez_procyon.greeting.trusted')).toContain(
      'Reyes Jr.。'
    );
    await setLocale('en');
    setCaptainName('د.');
    expect(shown('dialogue.rodriguez_procyon.greeting.trusted')).toContain(
      '\u2068د.\u2069 Your ship'
    );
  });

  it('names the captain in English when a translation is missing', async () => {
    const key = 'dialogue.rodriguez_procyon.greeting.trusted';
    const i18n = await reload();
    await i18n.setLocale('es');
    const { default: ES } = await import('@i18n/locales/es/index.js');
    delete ES[key];
    for (const form of ['neutral', 'feminine']) {
      i18n.setCaptainForm(form);
      i18n.setCaptainName('');
      expect(i18n.t(key)).toMatch(/^Good to see you again, captain\./);
      i18n.setCaptainName('Reyes');
      expect(i18n.t(key)).toMatch(/^Good to see you again, Reyes\./);
    }
  });

  it('still throws when a caller forgets a parameter', () => {
    setCaptainName('Reyes');
    expect(() => t('common.credits')).toThrow();
    expect(() => withParams({ a: 1 }, () => t('common.credits'))).toThrow();
  });
});

describe('the form of address', () => {
  afterEach(() => vi.restoreAllMocks());

  it('changes what each language says, from the first visit', async () => {
    const key = 'dialogue.okonkwo_ross154.greeting.friendly';
    for (const lang of Object.keys(LOCALES)) {
      const i18n = await reload();
      await i18n.setLocale(lang);
      const said = CAPTAIN_FORMS.map((form) => {
        i18n.setCaptainForm(form);
        return i18n.t(key, { register: 'vous', captainRegister: 'vous' });
      });
      expect(new Set(said).size, lang).toBe(CAPTAIN_FORMS.length);
    }
  });

  it('is kept for each language apart, and comes back with it', async () => {
    const i18n = await reload();
    await i18n.setLocale('es');
    i18n.setCaptainForm('feminine');
    await i18n.setLocale('fr');
    expect(i18n.getCaptainForm()).toBe('neutral');
    i18n.setCaptainForm('masculine');
    await i18n.setLocale('es');
    expect(i18n.getCaptainForm()).toBe('feminine');

    const next = await reload();
    expect(next.getLocale()).toBe('es');
    expect(next.getCaptainForm()).toBe('feminine');
    await next.setLocale('fr');
    expect(next.getCaptainForm()).toBe('masculine');
    await next.setLocale('en');
    expect(next.getCaptainForm()).toBe('neutral');
  });

  it.each([
    ['nothing', null],
    ['no JSON', '{oops'],
    ['a list', '["feminine"]'],
    ['null', 'null'],
    ['a value the game has no form for', '{"es":"royal"}'],
    ['a value that is no text', '{"es":{"a":1}}'],
    ['an inherited property', '{"es":"toString"}'],
  ])('is neutral when storage holds %s', async (_, stored) => {
    if (stored !== null) localStorage.setItem(FORMS_KEY, stored);
    localStorage.setItem('trampFreighterLocale', 'es');
    const i18n = await reload();
    expect(i18n.getCaptainForm()).toBe('neutral');
    expect(i18n.t('common.captain')).toBe('Comandante');
  });

  it("leaves the other languages' choices as they are, even unknown ones", async () => {
    localStorage.setItem(
      FORMS_KEY,
      '{"es":"feminine","it":"feminine","fr":"royal"}'
    );
    localStorage.setItem('trampFreighterLocale', 'pt-BR');
    const i18n = await reload();
    i18n.setCaptainForm('masculine');
    expect(JSON.parse(localStorage.getItem(FORMS_KEY))).toEqual({
      es: 'feminine',
      it: 'feminine',
      fr: 'royal',
      'pt-BR': 'masculine',
    });
    i18n.setCaptainForm('neutral');
    expect(JSON.parse(localStorage.getItem(FORMS_KEY))).toEqual({
      es: 'feminine',
      it: 'feminine',
      fr: 'royal',
    });
  });

  it('lasts until the page closes when the browser stores nothing', async () => {
    localStorage.setItem('trampFreighterLocale', 'es');
    const i18n = await reload();
    const refuse = () => {
      throw new Error('SecurityError');
    };
    vi.spyOn(localStorage, 'getItem').mockImplementation(refuse);
    vi.spyOn(localStorage, 'setItem').mockImplementation(refuse);
    i18n.setCaptainForm('feminine');
    await i18n.setLocale('fr');
    i18n.setCaptainForm('masculine');
    await i18n.setLocale('es');
    expect(i18n.getCaptainForm()).toBe('feminine');
  });

  it('takes a reset to neutral from another tab', async () => {
    localStorage.setItem(FORMS_KEY, '{"es":"feminine"}');
    localStorage.setItem('trampFreighterLocale', 'fr');
    const i18n = await reload();
    localStorage.setItem(FORMS_KEY, '{}');
    i18n.setCaptainForm('masculine');
    expect(JSON.parse(localStorage.getItem(FORMS_KEY))).toEqual({
      fr: 'masculine',
    });
  });

  it('keeps every choice of the visit when storage can be read but not written', async () => {
    localStorage.setItem(FORMS_KEY, '{"es":"masculine"}');
    localStorage.setItem('trampFreighterLocale', 'es');
    const i18n = await reload();
    const full = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    i18n.setCaptainForm('feminine');
    await i18n.setLocale('fr');
    i18n.setCaptainForm('masculine');
    await i18n.setLocale('es');
    expect(i18n.getCaptainForm()).toBe('feminine');

    // Once it can be written again, all of them are stored
    full.mockRestore();
    await i18n.setLocale('pt-BR');
    i18n.setCaptainForm('feminine');
    expect(JSON.parse(localStorage.getItem(FORMS_KEY))).toEqual({
      es: 'feminine',
      fr: 'masculine',
      'pt-BR': 'feminine',
    });
  });

  it('refuses a form the game does not have', () => {
    setLocale('en');
    expect(() => setCaptainForm('royal')).toThrow('Unknown form');
    expect(getLocale()).toBe('en');
    expect(getCaptainForm()).toBe('neutral');
  });
});
