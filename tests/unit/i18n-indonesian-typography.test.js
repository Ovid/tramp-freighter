import { describe, expect, it } from 'vitest';

import ID from '@i18n/locales/id/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Indonesian typography (EYD) in every Indonesian message: curly quotes,
 * typographic apostrophes and ellipses, an unspaced em dash, a decimal comma,
 * and nothing between a number and its %. Checked on the message's literal
 * text, so ICU syntax such as {d, number, ::.0} is not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

const SMALL_LETTER = 'a small letter at the start of a sentence';

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use “ ” or ’)'],
  [(t) => /[«»„]/u.test(t), 'a foreign quote mark (use “ ”)'],
  [(t) => t.includes('...'), 'three dots (use …)'],
  [(t) => count(t, '“') !== count(t, '”'), 'unpaired “ ”'],
  [(t) => /\s[;:!?,.]/u.test(t), 'a space before punctuation'],
  [(t) => /\s%/u.test(t), 'a space before %'],
  [(t) => /\s—|—\s/u.test(t), 'a space around an em dash'],
  [(t) => /\d\.\d(?!\d\d)/u.test(t), 'a decimal point (use a comma)'],
  [(t) => /\d\s?₡/u.test(t), 'the ₡ after the amount'],
  [(t) => /\d ?tc(?!\p{L})/u.test(t), 'no no-break space before tc'],
  // A register choice in mid-sentence is easily copied to the start of one
  [(t) => /(?:^\s*|“|[.!?*]”? )kamu(?!\p{L})/u.test(t), SMALL_LETTER],
  // Buku-buku, never the shorthand buku2
  [(t) => /\p{L}2(?!\p{L}|\d)/u.test(t), 'a 2 for a doubled word'],
];

/** Problems in one message, as readable descriptions */
function typographyProblems(message) {
  const all = shownTexts(message, 'id');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

// The game puts this clause into a sentence, and capitalizes it if it is first
const CLAUSE = 'hud.activeMissions.abandon.fee';

describe('Indonesian typography', () => {
  it.each([
    ['Dia bilang "tidak"', 'a straight quote (use “ ” or ’)'],
    ['«Tidak»', 'a foreign quote mark (use “ ”)'],
    ['Lalu...', 'three dots (use …)'],
    ['“Tidak', 'unpaired “ ”'],
    ['Harga : 3', 'a space before punctuation'],
    ['{n, number}\u00a0%', 'a space before %'],
    ['Tunggu — jangan', 'a space around an em dash'],
    ['2.3 jam', 'a decimal point (use a comma)'],
    ['100₡', 'the ₡ after the amount'],
    [
      'Siap? {register, select, tu {kamu} other {Anda}} yakin?',
      'a small letter at the start of a sentence',
    ],
    ['Katanya: “kamu yakin?”', 'a small letter at the start of a sentence'],
    ['100\u00a0₡', 'the ₡ after the amount'],
    ['{n, number} tc', 'no no-break space before tc'],
    ['kapal2 lain', 'a 2 for a doubled word'],
    ['{a, select, x {“Ya} other {“Ya”}}', 'unpaired “ ”'],
  ])('catches %s', (message, problem) => {
    expect(typographyProblems(message)).toEqual([problem]);
  });

  it('accepts correct text', () => {
    expect(
      typographyProblems(
        '“Sudah siap?” {n, number, ::.0}%, 2,3\u00a0tc, 2,3 tahun cahaya, ₡1.000, Jum’at…'
      )
    ).toEqual([]);
  });

  it('holds in every message', () => {
    const problems = Object.entries(ID).flatMap(([key, message]) =>
      typographyProblems(message)
        .filter((p) => !(key === CLAUSE && p === SMALL_LETTER))
        .map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
