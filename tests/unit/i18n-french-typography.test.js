import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import FR from '@i18n/locales/fr/index.js';

/**
 * French typography in every French message: typographic apostrophes and
 * guillemets, a narrow no-break space before ; ! ?, and a no-break space
 * before : and inside guillemets. Checked on the message's literal text, so ICU
 * syntax such as {d, number, ::.0} is not mistaken for punctuation.
 */

// The parser's element type for literal text
const LITERAL = 0;

// U+202F, then U+00A0: both look like a plain space here
const NNBSP = ' ';
const NBSP = ' ';
// Stands for a placeholder: not a space, so a value right before ; ! ? :
// still needs the message to write one
const SLOT = '';

/** The literal text of a parsed message, each placeholder as SLOT */
function literalText(elements, out = []) {
  for (const el of elements) {
    out.push(el.type === LITERAL ? el.value : SLOT);
    if (el.options) {
      for (const option of Object.values(el.options)) {
        literalText(option.value, out);
      }
    }
    if (el.children) literalText(el.children, out);
  }
  return out.join('');
}

/** Each rule: a pattern that must not match, and what it means */
const RULES = [
  [/'/u, 'a straight apostrophe (use ’)'],
  [/"/u, 'a straight double quote (use « »)'],
  [/[“”]/u, 'English quote marks (use « »)'],
  [
    new RegExp(`[^${NNBSP}][;!?]`, 'u'),
    'no narrow no-break space before ; ! or ?',
  ],
  [new RegExp(`[^${NBSP}]:`, 'u'), 'no no-break space before :'],
  [new RegExp(`«[^${NBSP}]`, 'u'), 'no no-break space after «'],
  [new RegExp(`[^${NBSP}]»`, 'u'), 'no no-break space before »'],
];

/** French problems in one message, as readable descriptions */
export function typographyProblems(message) {
  const ast = new IntlMessageFormat(message, 'fr', undefined, {
    ignoreTag: true,
  }).getAst();
  const text = literalText(ast);
  return RULES.filter(([pattern]) => pattern.test(text)).map(
    ([, problem]) => problem
  );
}

describe('French typography', () => {
  it('catches each rule', () => {
    expect(typographyProblems("l'eau")).toHaveLength(1);
    expect(typographyProblems('Prêt ?')).toEqual([
      'no narrow no-break space before ; ! or ?',
    ]);
    expect(typographyProblems(`Prêt${NNBSP}?`)).toEqual([]);
    expect(typographyProblems('Prix : 3')).toHaveLength(1);
    expect(typographyProblems(`Prix${NBSP}: 3`)).toEqual([]);
    expect(typographyProblems('« oui »')).toHaveLength(2);
    expect(typographyProblems(`«${NBSP}oui${NBSP}»`)).toEqual([]);
    expect(typographyProblems('{d, number, ::.0} al')).toEqual([]);
    // A value never brings its own space, so the message writes it
    expect(typographyProblems('{count}?')).toEqual([
      'no narrow no-break space before ; ! or ?',
    ]);
    expect(typographyProblems('{system}:')).toEqual([
      'no no-break space before :',
    ]);
  });

  it('holds in every French message', () => {
    const problems = Object.entries(FR).flatMap(([key, message]) =>
      typographyProblems(message).map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
