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
  id: 'kapten',
  ja: '船長',
  'pt-BR': 'comandante|capitão|capitã',
  ru: 'капитан',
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
  ru: /(?<!с)я$|(?:а|ась)$|^(?:дочь|мэм|её|ей|ней)$/u,
};

/**
 * The words that show a man and those that show a woman, in the languages where
 * few or no words agree with a person. A new term of address goes here.
 */
const GENDERED = {
  en: {
    masculine:
      /\b(?:man|gentleman|sir|dude|king|brother|son|he|his|himself)\b/iu,
    feminine:
      /\b(?:woman|lady|ma'am|madam|girl|queen|sister|daughter|she|her|herself)\b/iu,
  },
  de: {
    masculine:
      /(?<!\p{L})(?:Mann|Herr|Junge|König|Bruder|Sohn|Chef|Kollege|Partner|Freund|Feind|Kunde|Händler|Spieler)(?!\p{L})/u,
    feminine:
      /(?<!\p{L})(?:Frau|Dame|Mädel|Schwester|Tochter|(?:König|Chef|Kolleg|Partner|Freund|Feind|Kund|Händler|Spieler)in)(?!\p{L})/u,
  },
  id: {
    masculine:
      /(?<!\p{L})(?:Pak|Bapak|Mas|pria|putraku|saudara(?:ku)?|raja)(?!\p{L})/iu,
    feminine:
      /(?<!\p{L})(?:Bu|Ibu|Mbak|wanita|putriku|saudari(?:ku)?|ratu)(?!\p{L})/iu,
  },
  // 彼女 (she) begins with the character for he
  ja: {
    masculine:
      /ミスター|サー(?![ァ-ヶー])|旦那|兄さん|兄ちゃん|兄弟|紳士|キング|男|彼(?!女)/u,
    feminine:
      /マダム|マム(?![ァ-ヶー])|姐さん|姉さん|姉ちゃん|姉妹|淑女|クイーン|女/u,
  },
  'zh-Hans': {
    masculine: /先生|老弟|弟兄|大哥|小伙子|帅哥|赌王|男人|他/u,
    feminine: /女士|妹子|大姐|姊妹|姑娘|美女|赌后|女人|她/u,
  },
};

/**
 * Everything an NPC may say first to a captain who hasn't talked to them. Cole
 * has several: his greeting follows heat, debt, and what he thinks of the
 * captain, which all change without a meeting, and he may send a message
 * before they meet.
 */
const FIRST_LINES = {
  chen_barnards: ['dialogue.chen_barnards.greeting.neutral'],
  cole_sol: [
    'dialogue.cole_sol.greeting.heatLow',
    'dialogue.cole_sol.greeting.heatLowCold',
    'dialogue.cole_sol.greeting.heatLowNeutral',
    'dialogue.cole_sol.greeting.heatLowWarm',
    'dialogue.cole_sol.greeting.heatMedium',
    'dialogue.cole_sol.greeting.heatMediumNeutral',
    'dialogue.cole_sol.greeting.heatMediumWarm',
    'dialogue.cole_sol.greeting.heatHigh',
    'dialogue.cole_sol.greeting.heatHighNeutral',
    'dialogue.cole_sol.greeting.heatCritical',
    'dialogue.cole_sol.greeting.debtCleared',
    'narrative.time_debt_warning.1',
    'narrative.cole_first_payment_hint.1',
    'game.mission.cole.cole_courier.offer',
    'game.mission.cole.cole_passenger.offer',
    'game.mission.cole.cole_intimidation.offer',
  ],
  okonkwo_ross154: ['dialogue.okonkwo_ross154.greeting.neutral'],
  whisper_sirius: ['dialogue.whisper_sirius.greeting.neutral'],
  vasquez_epsilon: ['dialogue.vasquez_epsilon.greeting.firstMeeting'],
  kim_tau_ceti: ['dialogue.kim_tau_ceti.greeting.neutral'],
  rodriguez_procyon: ['dialogue.rodriguez_procyon.greeting.neutral'],
  osman_luyten: ['dialogue.osman_luyten.greeting.neutral'],
  kowalski_alpha_centauri: [
    'dialogue.kowalski_alpha_centauri.greeting.neutral',
  ],
  liu_wolf359: ['dialogue.liu_wolf359.greeting.neutral'],
  tanaka_barnards: [
    'narrative.tanaka_intro.1',
    'dialogue.tanaka_barnards.hint.rep',
  ],
  yumi_delta_pavonis: ['dialogue.yumi_delta_pavonis.greeting.line.round0'],
};

/** The bare words for a man and a woman, which say nothing of the rank */
const MAN_OR_WOMAN = {
  en: /(?<!\p{L})(?:man|woman)(?!\p{L})/iu,
  de: /(?<!\p{L})(?:Mann|Frau)(?!\p{L})/iu,
  es: /(?<!\p{L})(?:hombre|mujer)(?!\p{L})/iu,
  fr: /(?<!\p{L})(?:homme|femme)(?!\p{L})/iu,
  id: /(?<!\p{L})(?:pria|wanita)(?!\p{L})/iu,
  ja: /男|女/u,
  'pt-BR': /(?<!\p{L})(?:homem|mulher)(?!\p{L})/iu,
  ru: /мужчин|женщин/iu,
  'zh-Hans': /男人|女人/u,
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

  it('has the words for a man and a woman in the test for every language', () => {
    expect(Object.keys(MAN_OR_WOMAN).sort()).toEqual(
      Object.keys(LOCALES).sort()
    );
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

  // A form changes how the captain is addressed, not what they are told
  it.each([
    [
      'pt-BR',
      'dialogue.tanaka_barnards.hint.rep',
      /“Continue vindo[^.]*\. Chegaremos lá/,
    ],
    [
      'en',
      'dialogue.kowalski_alpha_centauri.greeting.family',
      /a real professional/,
    ],
    [
      'de',
      'dialogue.kowalski_alpha_centauri.greeting.family',
      /was Professionalität heißt/,
    ],
    [
      'pt-BR',
      'dialogue.kowalski_alpha_centauri.greeting.family',
      /profissional/,
    ],
    [
      'zh-Hans',
      'dialogue.kowalski_alpha_centauri.greeting.family',
      /真正的行家/,
    ],
    [
      'de',
      'dialogue.rodriguez_procyon.greeting.friendly',
      /wenn jemand weiß, was er tut/,
    ],
    ['en', 'dialogue.cole_sol.greeting.heatLowWarm', /my most reliable client/],
  ])('says the same to every captain in %s %s', (lang, key, kept) => {
    for (const captain of CAPTAINS) {
      expect(messageFor(CATALOGS[lang][key], captain)).toMatch(kept);
    }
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

    // The first thing each NPC says is where a new captain looks for the choice.
    // Read as a stranger hears it, since a form in the wording for the other
    // register would never be seen.
    it.each(
      ALL_NPCS.flatMap(({ id, register }) =>
        (FIRST_LINES[id] ?? []).map((key) => [key, register])
      )
    )(
      'greets a stranger differently for each form in %s, named or not',
      (key, register) => {
        for (const named of ['yes', 'no']) {
          const said = CAPTAIN_FORMS.map((form) =>
            format(catalog[key], lang, { form, named }, register, 2)
          );
          expect(new Set(said).size, said[0]).toBe(CAPTAIN_FORMS.length);
        }
      }
    );

    it('never makes a captain only a man or a woman', () => {
      const title = new RegExp(TITLE[lang], 'iu');
      const demoted = Object.entries(catalog).flatMap(([key, message]) =>
        formChoices(message)
          .filter(
            ({ other, masculine, feminine }) =>
              title.test(other) &&
              [masculine, feminine].some(
                (text) =>
                  MAN_OR_WOMAN[lang].test(text) &&
                  !/captained|menjadi kapten|船长|船長/.test(text)
              )
          )
          .map(() => key)
      );
      expect(demoted).toEqual([]);
    });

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
        (key) =>
          /Vasquez|巴斯克斯|バスケス|Васкес/.test(catalog[key]) &&
          !isVasquezLine(key)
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

  it('never says du beside mein Herr or meine Dame in German', () => {
    const mixed = CAPTAINS.flatMap((captain) =>
      aboutCaptain(CATALOGS.de)
        .filter(([, message]) => message.includes('register, select'))
        .filter(([, message]) =>
          /mein Herr|meine Dame/.test(format(message, 'de', captain, 'tu', 2))
        )
        .map(([key]) => key)
    );
    expect(mixed).toEqual([]);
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
