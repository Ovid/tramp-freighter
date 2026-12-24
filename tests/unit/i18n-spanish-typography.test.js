import { describe, expect, it } from 'vitest';

import ES from '@i18n/locales/es/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Spanish typography in every Spanish message: opening question and
 * exclamation marks, curly quotes with
 * the full stop after them, typographic apostrophes and ellipses, a decimal
 * comma, and a no-break space before %. Checked on the message's literal
 * text, so ICU syntax such as {d, number, ::.0} is not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use “ ” or ’)'],
  [(t) => /[«»]/u.test(t), 'guillemets (use “ ”)'],
  [(t) => t.includes('...'), 'three dots (use …)'],
  [(t) => count(t, '¿') !== count(t, '?'), 'unpaired ¿ ?'],
  [(t) => count(t, '¡') !== count(t, '!'), 'unpaired ¡ !'],
  [(t) => count(t, '“') !== count(t, '”'), 'unpaired “ ”'],
  [(t) => /\s[;:!?,.]/u.test(t), 'a space before punctuation'],
  [(t) => /[^\u00a0]%/u.test(t), 'no no-break space before %'],
  [(t) => /\.”/u.test(t), 'a full stop inside the quotes'],
  [(t) => /\d\.\d(?!\d\d)/u.test(t), 'a decimal point (use a comma)'],
];

/** Spanish problems in one message, as readable descriptions */
export function typographyProblems(message) {
  const all = shownTexts(message, 'es');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

describe('Spanish typography', () => {
  it('catches each rule', () => {
    expect(typographyProblems('Dijo "no"')).toHaveLength(1);
    expect(typographyProblems('«No»')).toHaveLength(1);
    expect(typographyProblems('Y...')).toHaveLength(1);
    expect(typographyProblems('Qué quieres?')).toEqual(['unpaired ¿ ?']);
    expect(typographyProblems('Cuidado!')).toEqual(['unpaired ¡ !']);
    expect(typographyProblems('“No')).toEqual(['unpaired “ ”']);
    expect(typographyProblems('Precio : 3')).toHaveLength(1);
    expect(typographyProblems('50%')).toEqual(['no no-break space before %']);
    expect(typographyProblems('50 %')).toEqual(['no no-break space before %']);
    expect(typographyProblems('{n, number}%')).toHaveLength(1);
    expect(typographyProblems('“No.”')).toHaveLength(1);
    expect(typographyProblems('2.3 horas')).toHaveLength(1);
    expect(typographyProblems('{a, select, x {Sí?} other {¿Sí?}}')).toEqual([
      'unpaired ¿ ?',
    ]);
    // Each option of an earlier choice counts, not only its first
    expect(
      typographyProblems(
        '{a, select, x {Sí} other {Sí?}} {b, select, y {no} other {ni}}'
      )
    ).toEqual(['unpaired ¿ ?']);
    expect(
      typographyProblems('“¿Listo?” {n, number, ::.0}\u00a0% y 2,3…')
    ).toEqual([]);
  });

  // {tip} and {line} are whole sentences, so their full stop would land inside
  // the quotes, where typographyProblems sees only a placeholder
  it('never quotes a whole inserted sentence', () => {
    const quoted = Object.keys(ES).filter((key) =>
      /“\{(?:tip|line)\}”/u.test(ES[key])
    );
    expect(quoted).toEqual([]);
  });

  it('holds in every Spanish message', () => {
    const problems = Object.entries(ES).flatMap(([key, message]) =>
      typographyProblems(message).map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
