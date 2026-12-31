import { describe, expect, it } from 'vitest';

import RU from '@i18n/locales/ru/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Russian typography in every Russian message: « » quotes with „ “ inside and
 * the full stop after them, a single-character ellipsis, a spaced em dash that
 * never starts a line, the letter ё, a decimal comma, and a no-break space
 * before %, ₡, and an abbreviated light-year. Checked on the message's literal
 * text, so ICU syntax such as {d, number, ::.0} is not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

// Common words that need ё. Not every one: "все" and "нем" are also words with
// е. A new slip goes here.
const WITHOUT_YO =
  /(?<!\p{L})(?:еще|ее|нее|мое|твое|свое|чье|идет|найдет|придет|пойдет|уйдет|дает|берет|ждет|живет|везет|несет|ведет|вернется|остается|удается|счет(?:у|ом|е)?|расчет\p{L}{0,2}|отчет\p{L}{0,2}|учет\p{L}{0,2}|полет(?:а|у|ом|е|ы|ов)?|налет\p{L}{0,2}|взлет\p{L}{0,2}|перелет\p{L}{0,2}|самолет\p{L}{0,2}|звездн\p{L}+|звезд|тяжел(?:ый|ая|ое|ые|ого|ой|ых|ым)|надежн\p{L}+|темн(?:ый|ая|ое|ые|ого|ой)|черн(?:ый|ая|ое|ые|ого|ой|ом)|желт\p{L}+|зеленый|четк\p{L}+|легк(?:ий|ая|ое|ие|их|ого|ой)|дешев(?:ый|ая|ое|ые|о)|серьезн\p{L}+|определенн\p{L}+|объем\p{L}{0,2}|подъем|прием\p{L}{0,2}|заем|жесткий|жестко|причем|вперед|трех|четырех|веселый|пришел|ушел|нашел|прошел|шел|Шепот)(?!\p{L})/iu;

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use « »)'],
  [(t) => /[”‘’]/u.test(t), 'a foreign quote mark (use « »)'],
  [(t) => count(t, '«') !== count(t, '»'), 'unpaired « »'],
  [(t) => count(t, '„') !== count(t, '“'), 'unpaired „ “'],
  [
    (t) => t.replace(/«[^»]*»/gu, '').includes('„'),
    '„ “ outside « » (use « »)',
  ],
  [(t) => /\.»/u.test(t), 'a full stop inside » (put it after)'],
  [(t) => t.includes('...'), 'three dots (use …)'],
  [(t) => /[\s\u00a0]–|–[\s\u00a0]/u.test(t), 'an en dash as a dash (use —)'],
  [(t) => /\S - /u.test(t), 'a hyphen as a dash (use —)'],
  // One that opens a text or a paragraph introduces speech
  [(t) => /[^\u00a0\n]—/u.test(t), 'no no-break space before —'],
  [(t) => /—[^\s]/u.test(t), 'no space after —'],
  [(t) => /[\s\u00a0][;:!?,.…]/u.test(t), 'a space before punctuation'],
  [(t) => /[^\u00a0]%/u.test(t), 'no no-break space before %'],
  [(t) => /(?<!\u00a0)₡|₡\s*\d/u.test(t), 'no no-break space before ₡'],
  [
    (t) => /[^\u00a0(«]св\.|св\.(?!\u00a0(?:г\.|лет))/u.test(t),
    'an ordinary space around св. (use no-break spaces)',
  ],
  [(t) => /\d\.\d/u.test(t), 'a decimal point (use a comma)'],
  [(t) => WITHOUT_YO.test(t), 'е for ё'],
  // Latin a, c, e, o, p, and x look the same as the Cyrillic letters
  [
    (t) => /[а-яё][a-z]|[a-z][а-яё]/iu.test(t),
    'Latin and Cyrillic letters in one word',
  ],
];

/** Russian problems in one message, as readable descriptions */
export function typographyProblems(message) {
  const all = shownTexts(message, 'ru');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

describe('Russian typography', () => {
  it('catches each rule', () => {
    for (const wrong of [
      'Он говорит "нет"',
      'Он говорит „нет“',
      '«Нет',
      '«„Нет»',
      '«Нет.»',
      'И вот...',
      'Хорошо\u00a0– значит, летим',
      'Хорошо - значит, летим',
      'Хорошо — значит, летим',
      'Хорошо\u00a0—значит, летим',
      'Цена : 3',
      '50%',
      '50 %',
      '{n, number}%',
      '{n, number}₡',
      '₡{n, number}',
      '{n, number} св.\u00a0г.',
      '{n, number}\u00a0св. г.',
      '2.3 часа',
      'Еще один',
      'Звездная карта',
      'Kорпус',
      // Each option of a choice counts, not only its first
      '{a, select, x {Да} other {Да...}}',
    ]) {
      expect(typographyProblems(wrong), wrong).toHaveLength(1);
    }
    for (const right of [
      '«Готово\u00a0— или „почти“?» {n, number, ::.0}\u00a0% и 2,3\u00a0св.\u00a0г.',
      '—\u00a0Время\u00a0— деньги.',
      '1500–2500\u00a0₡',
      'Ещё 20\u00a0св.\u00a0лет…',
    ]) {
      expect(typographyProblems(right), right).toEqual([]);
    }
  });

  it('holds in every Russian message', () => {
    const problems = Object.entries(RU)
      // 05.03.2351: full stops between numbers, not a decimal
      .filter(([key]) => key !== 'game.ship.date')
      .flatMap(([key, message]) =>
        typographyProblems(message).map((p) => `${key}: ${p}`)
      );
    expect(problems).toEqual([]);
  });
});
