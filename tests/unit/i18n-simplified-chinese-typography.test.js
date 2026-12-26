import { describe, expect, it } from 'vitest';

import ZH_HANS from '@i18n/locales/zh-Hans/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Simplified Chinese typography in every message: curly quotes, full-width
 * punctuation with no spaces around it, and double-length ellipses and
 * dashes. Checked on the message's literal text, so ICU syntax is not mistaken
 * for text.
 */

const count = (text, char) => text.split(char).length - 1;

/** Each rule: whether a text breaks it, and what it means */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use “ ” or ‘ ’)'],
  [(t) => /[「」『』«»]/u.test(t), 'another script’s quotes (use “ ”)'],
  [(t) => count(t, '“') !== count(t, '”'), 'unpaired “ ”'],
  [(t) => count(t, '‘') !== count(t, '’'), 'unpaired ‘ ’'],
  [
    (t) => /‘/u.test(t.replaceAll(/“[^”]*”/gu, '')),
    '‘ ’ outside “ ” (‘ ’ is only for a quote inside a quote)',
  ],
  [
    (t) => /\p{Script=Han}[,;:!?()]|[,;:!?()]\p{Script=Han}/u.test(t),
    'half-width punctuation (use ，；：！？（）)',
  ],
  [(t) => /\p{Script=Han}\.(?![\d.])/u.test(t), 'a Latin full stop (use 。)'],
  [
    (t) => t.includes('...') || /(?<!…)…(?!…)/u.test(t),
    'a short ellipsis (use ……)',
  ],
  [(t) => /(?<!—)—(?!—)/u.test(t), 'a single dash (use ——)'],
  [
    (t) => /\p{Script=Han} [-–] | [-–] \p{Script=Han}/u.test(t),
    'a spaced hyphen (use ——)',
  ],
  [
    (t) =>
      /[ \u00a0][，。；：！？、）”…]|[，。；：！？、（“…][ \u00a0]/u.test(t),
    'a space beside full-width punctuation',
  ],
  [
    (t) => /\p{Script=Han} \p{Script=Han}/u.test(t),
    'a space between Chinese characters',
  ],
];

/** Problems in one message, as readable descriptions */
export function typographyProblems(message) {
  const all = shownTexts(message, 'zh-Hans');
  return RULES.filter(([broken]) => all.some(broken)).map(
    ([, problem]) => problem
  );
}

describe('Simplified Chinese typography', () => {
  it('catches each rule', () => {
    for (const bad of [
      '他说"不"',
      '「不」',
      '“不',
      '“‘不”',
      '‘不’',
      '价格:3',
      '好(吧)',
      '完了.',
      '等…',
      '等...',
      '船—货',
      '交易 - {system}',
      '好。 走',
      '好 走',
      '{a, select, x {好?} other {好？}}',
    ]) {
      expect(typographyProblems(bad), bad).toHaveLength(1);
    }
    expect(
      typographyProblems('“好吗？”等等……{n, number, ::.0}光年——50%（2.3）')
    ).toEqual([]);
  });

  it('holds in every message', () => {
    const problems = Object.entries(ZH_HANS).flatMap(([key, message]) =>
      typographyProblems(message).map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
