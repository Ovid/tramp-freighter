import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import EN from '@i18n/locales/en/index.js';
import FR from '@i18n/locales/fr/index.js';

// Type 0 is a literal in @formatjs/icu-messageformat-parser; every other
// element with a string value names an argument or a tag
const LITERAL = 0;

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

// Families whose keys are built from an id with keyOf, so no file names
// each key in full; the tests that walk each family's ids cover them
const DYNAMIC = [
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
  'title.shipNaming.suggestion.',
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

  it('every French message parses, with the English placeholders', () => {
    for (const [key, message] of Object.entries(FR)) {
      expect(EN, key).toHaveProperty([key]);
      const names = [...argumentNames(ast(message, 'fr'))];
      const address = addressParams(key);
      expect(names.filter((n) => !address.includes(n)).sort(), key).toEqual(
        [...argumentNames(ast(EN[key], 'en'))].sort()
      );
    }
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

  it('types every French file, so tsc names a misspelled key', () => {
    const dir = 'src/i18n/locales/fr';
    const type =
      "/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */\nconst FR = {";
    const untyped = readdirSync(dir).filter(
      (file) => !readFileSync(join(dir, file), 'utf8').includes(type)
    );
    expect(untyped).toEqual([]);
  });

  it('French has every English key', () => {
    expect(Object.keys(EN).filter((key) => !(key in FR))).toEqual([]);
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
