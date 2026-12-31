import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { ACHIEVEMENTS } from '@game/data/achievements-data.js';
import { LOCALES } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';

import { shownTexts } from '../message-texts.js';
import { playerLineKeys } from '../player-lines.js';
import { TRANSLATIONS } from '../translations.js';

// Type 0 is a literal in @formatjs/icu-messageformat-parser; every other
// element with a string value names an argument or a tag
const LITERAL = 0;
const PLURAL = 6;

/** Argument and tag names in an ICU AST, nested plural/select options included. */
function argumentNames(elements, names = new Set()) {
  for (const el of elements) {
    if (typeof el.value === 'string' && el.type !== LITERAL)
      names.add(el.value);
    for (const option of Object.values(el.options ?? {})) {
      argumentNames(option.value, names);
    }
    if (el.children) argumentNames(el.children, names);
  }
  return names;
}

/** The option names of every plural in an ICU AST, one array per plural. */
function pluralOptions(elements) {
  return elements.flatMap((el) => [
    ...(el.type === PLURAL ? [Object.keys(el.options)] : []),
    ...Object.values(el.options ?? {}).flatMap((o) => pluralOptions(o.value)),
    ...pluralOptions(el.children ?? []),
  ]);
}

// In these, "many" is only for whole millions, which only the top trading
// achievements show; a test below checks those
const NO_MANY = ['es', 'fr', 'it', 'pt-BR'];
// The wording is the same for one, so these leave the form out
const SAME_FOR_ONE = {
  'trade.feedback.fenced': ['en', 'es', 'fr'],
  'trade.fence.button': ['en', 'es', 'fr'],
  'trade.fence.buttonLabel': ['en', 'es'],
};

// Families whose keys are built from an id with keyOf, so no file names
// each key in full; the tests that walk each family's ids cover them
const DYNAMIC = [
  'gameMode.',
  'matrix.region.',
  'achievement.',
  'achievements.factionStanding.',
  'achievements.karma.',
  'danger.text.tier.',
  'game.mission.cole.',
  'game.npc.tier.',
  'good.',
  'mission.cole.',
  'npc.',
  'passenger.',
  'quest.',
  'quirk.',
  'region.',
  'star.',
  'upgrade.',
];

/**
 * The form-of-address parameters the game supplies to a line. A translation
 * may use them there and nowhere else, or the line throws when shown.
 * @param {string} key
 */
function addressParams(key) {
  if (/^(?:dialogue\.|npc\.[^.]+\.tip\.)/.test(key)) {
    return ['register', 'captainRegister'];
  }
  // Said outside a conversation, so passed by hand, without captainRegister
  const passed =
    /^game\.(?:config\.okonkwo\.|mission\.cole\.(?:[^.]+\.offer|destination|mandatory)$)/;
  return passed.test(key) ? ['register'] : [];
}

// What t() gives every message about the captain, so a translation may use one
// where the English doesn't, and the other way around
const CAPTAIN = ['captainName', 'captainNamed', 'captainForm'];

// The game shows each of these beside a job title or a name that has a colon, or
// puts a colon after it, so a second colon reads as a mistake
const BESIDE_COLON =
  /^(?:station\.jobFailed\.(?:cargoLost|kidnapped|late)|app\.encounterOutcome\.job(?:Failed|Kidnapped)|jobs\.board\.accepted|danger\.(?:combat\.returnFireFailureJobs|inspection\.hiddenPenalty)|event\.\w+\.(?:name|description)|game\.combat\.modifier\.\w+)$/;

/** Every source file outside the catalogs, concatenated */
function source(dir = 'src') {
  return readdirSync(dir, { withFileTypes: true })
    .map((e) => {
      const path = join(dir, e.name);
      if (e.isDirectory()) return path.endsWith('locales') ? '' : source(path);
      return /\.jsx?$/.test(e.name) ? readFileSync(path, 'utf8') : '';
    })
    .join('\n');
}

const ast = (message, locale) =>
  new IntlMessageFormat(message, locale).getAst();

describe('catalogs', () => {
  it('every English message parses', () => {
    for (const [key, message] of Object.entries(EN)) {
      expect(() => ast(message, 'en'), key).not.toThrow();
    }
  });

  it('has a folder for every language, and no other', () => {
    // Finder leaves .DS_Store files that git ignores
    const folders = readdirSync('src/i18n/locales', { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    expect(['en', ...Object.keys(TRANSLATIONS)].sort()).toEqual(folders.sort());
  });

  it('has one code per language', () => {
    const languages = Object.keys(LOCALES).map((code) => code.split('-')[0]);
    expect(
      languages.filter((lang, i) => languages.indexOf(lang) !== i),
      'browserLocale() compares only the part before the hyphen, so it would always pick the first of these. Make it compare script and region first (docs/adding-a-language.md, section 2).'
    ).toEqual([]);
  });

  describe.each(Object.entries(TRANSLATIONS))('%s', (lang, catalog) => {
    it('parses, with the English placeholders', () => {
      for (const [key, message] of Object.entries(catalog)) {
        expect(EN, key).toHaveProperty([key]);
        const names = [...argumentNames(ast(message, lang))];
        const supplied = [...addressParams(key), ...CAPTAIN];
        expect(names.filter((n) => !supplied.includes(n)).sort(), key).toEqual(
          [...argumentNames(ast(EN[key], 'en'))]
            .filter((n) => !CAPTAIN.includes(n))
            .sort()
        );
      }
    });

    // An NPC's two forms are often the same, so the wrong one can look right
    it('has the captain choose by captainRegister, never by register', () => {
      const wrong = [...playerLineKeys(catalog)].filter((key) =>
        argumentNames(ast(catalog[key], lang)).has('register')
      );
      expect(wrong).toEqual([]);
    });

    // The dialogue panel draws `*...*` as emphasis, and a lone one as it is.
    // Not the same number as in English: tu and vous can be two branches.
    it('has asterisks in pairs, in the dialogue lines that have them in English', () => {
      const count = (message) => message.split('*').length - 1;
      for (const [key, message] of Object.entries(catalog)) {
        expect(count(message) % 2, key).toBe(0);
        expect(count(message) > 0, key).toBe(count(EN[key]) > 0);
        if (!key.startsWith('dialogue.')) expect(count(message), key).toBe(0);
      }
    });

    // The code puts a value or a link right after it
    it('ends with a space where English does, or with full-width punctuation', () => {
      const joined = Object.keys(EN).filter(
        (key) => EN[key].endsWith(' ') && !/[ ：。]$/u.test(catalog[key])
      );
      expect(joined).toEqual([]);
    });

    it('has every English key', () => {
      expect(Object.keys(EN).filter((key) => !(key in catalog))).toEqual([]);
    });

    it('types every file, so tsc names a misspelled key', () => {
      const dir = `src/i18n/locales/${lang}`;
      const type = `/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */\nconst ${lang.toUpperCase().replaceAll('-', '_')} = {`;
      const untyped = readdirSync(dir).filter(
        (file) =>
          file.endsWith('.js') &&
          !readFileSync(join(dir, file), 'utf8').includes(type)
      );
      expect(untyped).toEqual([]);
    });
  });

  it.each(Object.entries({ en: EN, ...TRANSLATIONS }))(
    '%s: every plural has the forms the language needs',
    (lang, catalog) => {
      const needed = new Intl.PluralRules(lang)
        .resolvedOptions()
        .pluralCategories.filter(
          (c) => c !== 'many' || !NO_MANY.includes(lang)
        );
      const missing = Object.entries(catalog).flatMap(([key, message]) =>
        pluralOptions(ast(message, lang)).flatMap((options) =>
          needed
            .filter((c) => !options.includes(c))
            .filter((c) => c !== 'one' || !SAME_FOR_ONE[key]?.includes(lang))
            .map((c) => `${key}: ${c}`)
        )
      );
      expect(missing).toEqual([]);
    }
  );

  it.each(Object.entries({ en: EN, ...TRANSLATIONS }))(
    '%s: no colon of its own where the game already shows one',
    (lang, catalog) => {
      const keys = Object.keys(catalog).filter((key) => BESIDE_COLON.test(key));
      expect(keys).toContain('station.jobFailed.late');
      expect(keys).toContain('event.mining_strike.description');
      expect(keys).toContain('game.combat.modifier.source');
      expect(keys).toContain('danger.combat.returnFireFailureJobs');
      expect(keys).toContain('danger.inspection.hiddenPenalty');
      // One in brackets belongs to the brackets
      const outside = (text) => text.replace(/[(（][^)）]*[)）]/gu, '');
      expect(
        keys.filter((key) =>
          shownTexts(catalog[key], lang).some((text) =>
            /[:：]/u.test(outside(text))
          )
        )
      ).toEqual([]);
    }
  );

  // French "1 000 000 de crédits", not "1 000 000 crédits"
  it.each(Object.entries(TRANSLATIONS))(
    '%s: an achievement for a whole million uses the form for one',
    (lang, catalog) => {
      const rules = new Intl.PluralRules(lang);
      const missing = ACHIEVEMENTS.filter(
        ({ target }) => target >= 1e6 && rules.select(target) === 'many'
      )
        .map(({ id }) => `achievement.${id}.description`)
        .filter(
          (key) =>
            !pluralOptions(ast(catalog[key], lang)).some((options) =>
              options.includes('many')
            )
        );
      expect(missing).toEqual([]);
    }
  );

  // The option needs medicine aboard, and the outcome says the pirates saw it
  it('never warns that pirates will disbelieve a true medicine plea', () => {
    const disbelief =
      /believe|glauben|creen|croient|percaya|信じ|acreditam|верят|相信/iu;
    const wrong = Object.entries({ en: EN, ...TRANSLATIONS })
      .filter(([, c]) =>
        disbelief.test(c['danger.negotiation.medicineFailure'])
      )
      .map(([lang]) => lang);
    expect(wrong).toEqual([]);
  });

  it('allows a form of address only where the game supplies it', () => {
    const both = ['register', 'captainRegister'];
    expect(addressParams('dialogue.actionFailed')).toEqual(both);
    expect(addressParams('npc.liu_wolf359.tip.0')).toEqual(both);
    expect(addressParams('game.mission.cole.destination')).toEqual([
      'register',
    ]);
    expect(addressParams('game.mission.cole.accept')).toEqual([]);
    expect(addressParams('npc.liu_wolf359.role')).toEqual([]);
    expect(addressParams('common.ok')).toEqual([]);
  });

  it('has no English message that nothing uses', () => {
    const code = source();
    const unused = Object.keys(EN).filter(
      (key) =>
        !DYNAMIC.some((prefix) => key.startsWith(prefix)) &&
        !["'", '"', '`'].some((q) => code.includes(`${q}${key}${q}`))
    );
    expect(unused).toEqual([]);
  });
});
