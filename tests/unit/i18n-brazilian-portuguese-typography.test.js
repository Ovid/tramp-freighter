import { describe, expect, it } from 'vitest';

import PT_BR from '@i18n/locales/pt-BR/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Brazilian typography in every Brazilian Portuguese message: curly quotes,
 * typographic apostrophes and ellipses, a spaced em dash, a decimal comma, and
 * nothing between a number and its %. Checked on the message's literal text,
 * so ICU syntax such as {d, number, ::.0} is not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use “ ” or ’)'],
  [(t) => /[«»]/u.test(t), 'guillemets (use “ ”)'],
  [(t) => /[¿¡]/u.test(t), 'a Spanish opening mark'],
  [(t) => t.includes('...'), 'three dots (use …)'],
  [(t) => count(t, '“') !== count(t, '”'), 'unpaired “ ”'],
  [(t) => /\s[;:!?,.]/u.test(t), 'a space before punctuation'],
  [(t) => /\s%/u.test(t), 'a space before %'],
  [(t) => /[^\s“]—|—[^\s”,.?!]/u.test(t), 'no space around an em dash'],
  [(t) => /\d\.\d(?!\d\d)/u.test(t), 'a decimal point (use a comma)'],
];

/** Problems in one message, as readable descriptions */
function typographyProblems(message) {
  const all = shownTexts(message, 'pt-BR');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

describe('Brazilian Portuguese typography', () => {
  it.each([
    ['Disse "não"', 'a straight quote (use “ ” or ’)'],
    ['«Não»', 'guillemets (use “ ”)'],
    ['¿Quê?', 'a Spanish opening mark'],
    ['E...', 'three dots (use …)'],
    ['“Não', 'unpaired “ ”'],
    ['Preço : 3', 'a space before punctuation'],
    ['50 %', 'a space before %'],
    ['{n, number}\u00a0%', 'a space before %'],
    ['Espere—não', 'no space around an em dash'],
    ['2.3 horas', 'a decimal point (use a comma)'],
    ['{a, select, x {“Sim} other {“Sim”}}', 'unpaired “ ”'],
  ])('catches %s', (message, problem) => {
    expect(typographyProblems(message)).toEqual([problem]);
  });

  it('accepts correct text', () => {
    expect(
      typographyProblems(
        '“Tudo pronto?” {n, number, ::.0}% — 2,3 anos-luz, ₡1.000…'
      )
    ).toEqual([]);
  });

  it('holds in every message', () => {
    const problems = Object.entries(PT_BR).flatMap(([key, message]) =>
      typographyProblems(message).map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
