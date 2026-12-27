import { describe, expect, it } from 'vitest';

import DE from '@i18n/locales/de/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * German typography in every German message: „ “ quotes with ‚ ‘ inside,
 * typographic apostrophes and ellipses, a spaced en dash, a decimal comma, and
 * a no-break space before %, ₡, Lj, and an ellipsis that stands for whole
 * words. Checked on the message's literal text, so ICU syntax such as
 * {d, number, ::.0} is not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

// "Dir zu helfen ist gut" at the start of a sentence. After "wo", "was", or
// "wenn" the same words mean "is to be ...ed" ("Wo Erz zu holen ist"), and that
// takes no comma. A rule of thumb: it wrongly flags "Schwer zu finden ist sie
// nicht", and misses verbs other than "sein". Case counts, so that a noun such
// as "Das Hinzufügen" is not taken for a verb.
const BARE_INFINITIVE_CLAUSE =
  /(?:^|[.!?:„“])(?!\s*(?:(?:Und|Aber|Doch|Denn) )?(?:[Aa]ls|[Dd]a(?:ss)?|[Ff]alls|[Oo]b|[Ss]o(?:bald|lange)?|[Ww](?:as|eil|enn|er|ie|o)|[Zz]u) )[^.!?:,;…„“]*(?<!\p{L})(?:zu \p{Ll}+|\p{Ll}+zu\p{Ll}+)n (?:ist|war|wäre)\s/u;

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use „ “ or ’)'],
  [(t) => /[«»”]/u.test(t), 'a foreign quote mark (use „ “)'],
  [(t) => count(t, '„') !== count(t, '“'), 'unpaired „ “'],
  [(t) => count(t, '‚') !== count(t, '‘'), 'unpaired ‚ ‘'],
  [
    (t) => t.replace(/„[^“]*“/gu, '').includes('‚'),
    '‚ ‘ outside „ “ (use „ “)',
  ],
  [(t) => t.includes('...'), 'three dots (use …)'],
  [(t) => t.includes('—'), 'an em dash (use a spaced –)'],
  [(t) => /\p{L}–|–\p{L}/u.test(t), 'an en dash with no spaces'],
  [(t) => /\S - /u.test(t), 'a hyphen as a dash (use –)'],
  [(t) => /\s[;:!?,.]/u.test(t), 'a space before punctuation'],
  [(t) => / …/u.test(t), 'an ordinary space before …'],
  [(t) => /[^\u00a0]%/u.test(t), 'no no-break space before %'],
  [(t) => /(?<!\u00a0)₡|₡\s*\d/u.test(t), 'no no-break space before ₡'],
  [(t) => /[^\u00a0(]Lj(?!\p{L})/u.test(t), 'no no-break space before Lj'],
  [(t) => /\d\.\d(?!\d\d)/u.test(t), 'a decimal point (use a comma)'],
  [
    (t) => BARE_INFINITIVE_CLAUSE.test(t),
    'no comma after an infinitive clause',
  ],
];

/** German problems in one message, as readable descriptions */
export function typographyProblems(message) {
  const all = shownTexts(message, 'de');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

describe('German typography', () => {
  it('catches each rule', () => {
    for (const wrong of [
      'Er sagt "Nein"',
      '«Nein»',
      '„Nein',
      '„‚Nein“',
      '‚Nein‘',
      'Und...',
      'Gut\u00a0— also',
      'gut–also',
      'Gut - also',
      '{view} - Tramp Freighter Blues',
      'Preis : 3',
      'Und dann …',
      '50%',
      '50 %',
      '{n, number}%',
      '{n, number}₡',
      '₡{n, number}',
      '₡500',
      '{n, number} Lj',
      '2.3 Stunden',
      'Dir zu helfen ist gut',
      'Schön. Dich wiederzusehen ist gut',
      // Each option of a choice counts, not only its first
      '{a, select, x {Ja} other {Ja...}}',
    ]) {
      expect(typographyProblems(wrong), wrong).toHaveLength(1);
    }
    expect(
      typographyProblems(
        '„Fertig – oder ‚fast‘?“ {n, number, ::.0}\u00a0% und 2,3\u00a0Lj\u00a0…'
      )
    ).toEqual([]);
    expect(typographyProblems('1.500–2.500\u00a0₡')).toEqual([]);
    for (const right of [
      'Dir zu helfen, ist gut',
      'Wo Erz zu holen ist und wo nicht, weiß Zara.',
      'Frag Zara. Wo Erz zu holen ist und wo nicht, weiß sie.',
      'Und wenn nichts mehr zu retten ist\u00a0…',
      'So leicht zu finden ist sie nicht.',
      'Das Hinzufügen ist teuer.',
    ]) {
      expect(typographyProblems(right), right).toEqual([]);
    }
  });

  it('holds in every German message', () => {
    const problems = Object.entries(DE)
      // 05.03.2351: full stops between numbers, not a decimal
      .filter(([key]) => key !== 'game.ship.date')
      .flatMap(([key, message]) =>
        typographyProblems(message).map((p) => `${key}: ${p}`)
      );
    expect(problems).toEqual([]);
  });
});
