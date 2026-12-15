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
      expect([...argumentNames(ast(message, 'fr'))].sort(), key).toEqual(
        [...argumentNames(ast(EN[key], 'en'))].sort()
      );
    }
  });

  it('French has every English key', () => {
    expect(Object.keys(EN).filter((key) => !(key in FR))).toEqual([]);
  });
});
