import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { CAPTAIN_FORMS, LOCALES } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';
import ES from '@i18n/locales/es/index.js';

import { ALL_NPCS } from '@game/data/npc-data.js';

import {
  CAPTAINS,
  catalogFor,
  formChoices,
  messageFor,
} from '../captain-forms.js';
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
 * masculine never does, in the languages where words agree with a person
 */
const FEMININE = {
  es: /as?$/u,
  fr: /^(?:la|ma|sa)$|(?<!^l)e$/u,
  'pt-BR': /(?:[aà]s?|ã)$|^mulher$/u,
};

/**
 * The words that show a man and those that show a woman, in the languages where
 * few or no words agree with a person. A new term of address goes here.
 */
const GENDERED = {
  en: {
    masculine:
      /\b(?:man|gentleman|sir|mister|dude|king|brother|son|he|his|himself)\b/iu,
    feminine:
      /\b(?:woman|lady|ma'am|madam|miss|girl|queen|sister|daughter|she|her|herself)\b/iu,
  },
  de: {
    masculine:
      /(?<!\p{L})(?:Mann|Herr|Alter|König|Bruder|Sohn|Chef|Kollege|Partner|Freund|Feind|Kunde|Händler|Spieler)(?!\p{L})/u,
    feminine:
      /(?<!\p{L})(?:Frau|Dame|Mädel|Schwester|Tochter|(?:König|Chef|Kolleg|Partner|Freund|Feind|Kund|Händler|Spieler)in)(?!\p{L})/u,
  },
  'zh-Hans': {
    masculine: /先生|老弟|老兄|弟兄|大哥|小伙子|帅哥|赌王|男人|他/u,
    feminine: /女士|妹子|大姐|姊妹|姑娘|美女|赌后|女人|她/u,
  },
};

/**
 * What each NPC says when they first meet the captain. Tanaka says what the
 * captain still lacks for her first job, which for a new one is her trust.
 */
const FIRST_LINES = {
  chen_barnards: 'greeting.neutral',
  cole_sol: 'greeting.heatLowCold',
  okonkwo_ross154: 'greeting.neutral',
  whisper_sirius: 'greeting.neutral',
  vasquez_epsilon: 'greeting.firstMeeting',
  kim_tau_ceti: 'greeting.neutral',
  rodriguez_procyon: 'greeting.neutral',
  osman_luyten: 'greeting.neutral',
  kowalski_alpha_centauri: 'greeting.neutral',
  liu_wolf359: 'greeting.neutral',
  tanaka_barnards: 'hint.rep',
  yumi_delta_pavonis: 'greeting.line.round0',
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

  it('has a first line in the test for every NPC', () => {
    expect(Object.keys(FIRST_LINES).sort()).toEqual(
      ALL_NPCS.map(({ id }) => id).sort()
    );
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

    it('has wording for every form wherever it has a choice', () => {
      for (const [key, message] of Object.entries(catalog)) {
        for (const choice of formChoices(message)) {
          expect(Object.keys(choice).sort(), key).toEqual(
            CAPTAIN_FORMS.map((f) => (f === 'neutral' ? 'other' : f)).sort()
          );
          expect(new Set(Object.values(choice)).size, key).toBe(3);
        }
      }
    });

    // The first thing each NPC says is where a new captain looks for the choice
    it.each(Object.entries(FIRST_LINES))(
      'has %s greet a stranger differently for each form, named or not',
      (npc, line) => {
        const message = catalog[`dialogue.${npc}.${line}`];
        for (const named of ['yes', 'no']) {
          const said = CAPTAIN_FORMS.map((form) =>
            messageFor(message, { form, named })
          );
          expect(new Set(said).size, message).toBe(CAPTAIN_FORMS.length);
        }
      }
    );

    it('has a way to tell the forms apart in the test', () => {
      expect(lang in FEMININE !== lang in GENDERED).toBe(true);
    });

    it.runIf(lang in GENDERED)(
      'says a man’s words only in masculine and a woman’s only in feminine',
      () => {
        const { masculine, feminine } = GENDERED[lang];
        const choices = Object.entries(catalog).flatMap(([key, message]) =>
          formChoices(message).map((choice) => ({ key, ...choice }))
        );
        expect(choices.length).toBeGreaterThan(0);
        expect(
          choices.filter(
            (c) =>
              !masculine.test(c.masculine) ||
              feminine.test(c.masculine) ||
              !feminine.test(c.feminine) ||
              masculine.test(c.feminine) ||
              masculine.test(c.other) ||
              feminine.test(c.other)
          )
        ).toEqual([]);
      }
    );

    it.runIf(lang in FEMININE)(
      'has the masculine wording in masculine and the feminine in feminine',
      () => {
        const ending = FEMININE[lang];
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
