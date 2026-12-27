import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { captainForms, LOCALES } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';
import ES from '@i18n/locales/es/index.js';

import { CAPTAINS, catalogFor, messageFor } from '../captain-forms.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';
import { TRANSLATIONS } from '../translations.js';

const CATALOGS = { en: EN, ...TRANSLATIONS };
const NAME = 'Reyes';
const named = (catalog) =>
  Object.keys(catalog).filter((key) => catalog[key].includes('{captainName}'));

/** The word each language uses for the title, in any form */
const TITLE = {
  en: 'captain',
  de: 'captain',
  es: 'comandante|capitán|capitana',
  fr: 'capitaine',
  'pt-BR': 'comandante|capitão|capitã',
  'zh-Hans': '船长',
};

/**
 * What the feminine of a word that agrees with the player ends in, and the
 * masculine never does, in each language with forms of address
 */
const FEMININE = {
  es: /as?$/u,
  fr: /^(?:la|ma|sa)$|(?<!^l)e$/u,
  'pt-BR': /(?:[aà]s?|ã)$/u,
};

/** The words of a message, with an article apart from its preposition */
const wordsOf = (message) =>
  message
    .toLowerCase()
    .replace(/(?<!\p{L})del(?!\p{L})/gu, 'de el')
    .replace(/(?<!\p{L})du(?!\p{L})/gu, 'de le')
    .match(/\p{L}+/gu) ?? [];

/** Where the two forms differ, each masculine word with its feminine */
function formPairs(message) {
  const masculine = wordsOf(messageFor(message, { form: 'masculine' }));
  const feminine = wordsOf(messageFor(message, { form: 'feminine' }));
  // Forms that don't line up word for word can't be compared this way
  expect(feminine.length, message).toBe(masculine.length);
  return masculine
    .map((word, i) => [word, feminine[i]])
    .filter(([m, f]) => m !== f);
}

/** The messages that read differently for some captain */
const aboutCaptain = (catalog) =>
  Object.entries(catalog).filter(([, message]) =>
    /\{\s*captain(?:Name|Named|Form)\b/.test(message)
  );

const format = (message, lang, captain, register, count) =>
  String(
    new IntlMessageFormat(message, lang).format(
      new Proxy(
        {
          captainName: NAME,
          captainNamed: captain.named,
          captainForm: captain.form,
          register,
          captainRegister: register,
        },
        {
          has: () => true,
          get: (given, param) => (param in given ? given[param] : count),
        }
      )
    )
  );

describe('messageFor', () => {
  it('makes only the choices about the captain', () => {
    const message =
      '{register, select, tu {Hola{captainNamed, select, yes {, {captainName}} other {}}} other {{captainForm, select, masculine {Listo} feminine {Lista} other {Todo listo}}}} {count, plural, one {#} other {#s}}';
    expect(messageFor(message)).toBe(
      '{register, select, tu {Hola} other {Todo listo}} {count, plural, one {#} other {#s}}'
    );
    expect(messageFor(message, { form: 'feminine', named: 'yes' })).toBe(
      '{register, select, tu {Hola, {captainName}} other {Lista}} {count, plural, one {#} other {#s}}'
    );
  });
});

describe('the captain in the catalogs', () => {
  it('has a title in the test for every language', () => {
    expect(Object.keys(TITLE).sort()).toEqual(Object.keys(LOCALES).sort());
  });

  it('is never named in a reply, whose English is a rep-gain claim', () => {
    const replies = playerLineKeys(EN);
    expect(
      [...replies].filter((key) => /captain(?:Name|Form)/.test(EN[key]))
    ).toEqual([]);
  });

  // Each of them uses it in another line that says much the same
  it.each([
    'dialogue.rodriguez_procyon.just_machine',
    'dialogue.rodriguez_procyon.ask_tip',
    'dialogue.vasquez_epsilon.greeting.metBefore',
  ])('is named in %s', (key) => {
    expect(named(EN)).toContain(key);
  });

  // The guide lists these as exceptions to the rule for who uses the name
  it.each([
    'dialogue.yumi_delta_pavonis.r3_meridian',
    'dialogue.kowalski_alpha_centauri.greeting.trusted',
    'dialogue.tanaka_barnards.greeting.line.friendly',
    'dialogue.tanaka_barnards.hint.rep',
  ])('keeps the title in %s', (key) => {
    expect(EN[key]).toMatch(/captain/i);
    expect(named(EN)).not.toContain(key);
  });

  describe.each(Object.entries(CATALOGS))('%s', (lang, catalog) => {
    it('uses the name in the lines the English does', () => {
      expect(named(EN).length).toBeGreaterThan(0);
      expect(named(catalog).sort()).toEqual(named(EN).sort());
    });

    it('asks for a form only if it has them, and then for each one', () => {
      for (const [key, message] of Object.entries(catalog)) {
        const selects = message.split(/\{\s*captainForm\s*,\s*select\s*,/);
        for (const options of selects.slice(1)) {
          for (const form of captainForms(lang)) {
            expect(options, key).toMatch(new RegExp(`\\b${form}\\s*\\{`));
          }
          expect(options, key).toMatch(/\bother\s*\{/);
        }
        if (captainForms(lang).length === 0) {
          expect(selects.length, key).toBe(1);
        }
      }
    });

    it.runIf(captainForms(lang).length)(
      'has the masculine wording in masculine and the feminine in feminine',
      () => {
        const ending = FEMININE[lang];
        expect(ending, 'an entry in FEMININE').toBeDefined();
        const pairs = Object.entries(catalog).flatMap(([key, message]) =>
          formPairs(message).map(([m, f]) => ({ key, m, f }))
        );
        expect(pairs.length).toBeGreaterThan(0);
        expect(
          pairs.filter(({ m, f }) => ending.test(m) || !ending.test(f))
        ).toEqual([]);
      }
    );

    it.each(CAPTAINS)(
      'reads whole for every register and count ($form, named: $named)',
      (captain) => {
        for (const [key, message] of aboutCaptain(catalog)) {
          const uses =
            messageFor(message, captain).split('{captainName}').length - 1;
          for (const register of ['tu', 'vous']) {
            for (const count of [1, 2, 5]) {
              const text = format(message, lang, captain, register, count);
              expect(text, key).not.toMatch(/captain(?:Name|Form)|undefined/);
              const times = text.split(NAME).length - 1;
              if (uses === 0) expect(times, key).toBe(0);
              // Once per register at most: a name in every sentence grates
              else expect(times, key).toBe(1);
            }
          }
        }
      }
    );

    it('puts no title beside the name, which may hold one', () => {
      const doubled = new RegExp(
        `(?:${TITLE[lang]})[\\s,，]*${NAME}|${NAME}[\\s,，]*(?:${TITLE[lang]})(?!\\p{L})`,
        'iu'
      );
      for (const captain of CAPTAINS.filter((c) => c.named === 'yes')) {
        for (const key of named(catalog)) {
          for (const register of ['tu', 'vous']) {
            expect(
              format(catalog[key], lang, captain, register, 2),
              key
            ).not.toMatch(doubled);
          }
        }
      }
    });

    it('leaves Vasquez, who has no gender, out of the form of address', () => {
      const about = Object.keys(catalog).filter(
        (key) => /Vasquez|巴斯克斯/.test(catalog[key]) && !isVasquezLine(key)
      );
      // None found means the name is spelled another way here
      expect(about).not.toEqual([]);
      for (const key of about) {
        expect(messageFor(catalog[key], { form: 'feminine' }), key).toBe(
          messageFor(catalog[key], { form: 'masculine' })
        );
      }
    });
  });

  it('says capitán only to a man and capitana only to a woman in Spanish', () => {
    for (const [form, wrong] of [
      ['masculine', /capitana/iu],
      ['feminine', /capit[aá]n(?!a)/iu],
      ['neutral', /capit[aá]n/iu],
    ]) {
      for (const captain of CAPTAINS.filter((c) => c.form === form)) {
        const catalog = catalogFor(ES, captain);
        expect(
          Object.keys(catalog).filter((key) => wrong.test(catalog[key])),
          `${form}, named: ${captain.named}`
        ).toEqual([]);
      }
    }
  });
});
