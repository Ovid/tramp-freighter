import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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

const SPACED_VALUE =
  'a space between Chinese and a number or a Latin or Greek letter';

// No room for a colon there, so a space parts the label from its value
const SPACED_VALUE_KEYS = new Set([
  'hud.mobile.fuel',
  'hud.mobile.hull',
  'hud.mobile.engine',
  'hud.mobile.lifeSupport',
]);

/**
 * Each rule: whether a text breaks it, what it means, and whether to check it
 * with Chinese in the placeholders too. The rules about spaces can't be: a
 * placeholder may hold Latin text or a number.
 */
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
    (t) =>
      /[\p{Script=Han}%”’）》…—][,;:!?()]|[,;:!?()][ \u00a0]?[\p{Script=Han}“‘（《]/u.test(
        t
      ),
    'half-width punctuation (use ，；：！？（）)',
    true,
  ],
  [
    (t) =>
      /[\p{Script=Han}%”’）》…—]\.(?![\d.])|(?<!\.)\.[ \u00a0]?[\p{Script=Han}“‘（《]/u.test(
        t
      ),
    'a Latin full stop (use 。)',
    true,
  ],
  [
    (t) => t.includes('...') || /(?<!…)…(?!…)/u.test(t),
    'a short ellipsis (use ……)',
  ],
  [(t) => /(?<!—)—(?!—)/u.test(t), 'a single dash (use ——)'],
  [
    (t) =>
      /\p{Script=Han}[ \u00a0][-–][ \u00a0]|[ \u00a0][-–][ \u00a0]\p{Script=Han}/u.test(
        t
      ),
    'a spaced hyphen (use ——)',
  ],
  [
    (t) =>
      /[ \u00a0][，。；：！？、（）》”’…—]|[，。；：！？、（）《“‘…—][ \u00a0]|\p{Script=Han}[ \u00a0][“‘《]|[”’》][ \u00a0]\p{Script=Han}/u.test(
        t
      ),
    'a space beside full-width punctuation',
  ],
  [
    (t) => /\p{Script=Han}[ \u00a0]\p{Script=Han}/u.test(t),
    'a space between Chinese characters',
  ],
  [
    (t) =>
      /\p{Script=Han}[ \u00a0][-+−₡]?[\d\p{Script=Latin}\p{Script=Greek}]|[\d%\p{Script=Latin}\p{Script=Greek}][ \u00a0]\p{Script=Han}/u.test(
        t
      ),
    SPACED_VALUE,
  ],
  [(t) => /\d[ \u00a0]%/u.test(t), 'a space before %'],
];

/** Problems in one message, as readable descriptions */
export function typographyProblems(message) {
  // The dialogue panel removes the asterisks around an action
  const shown = message.replaceAll('*', '');
  const all = shownTexts(shown, 'zh-Hans');
  const withHan = [...all, ...shownTexts(shown, 'zh-Hans', '字')];
  return RULES.filter(([broken, , hanToo]) =>
    (hanToo ? withHan : all).some(broken)
  ).map(([, problem]) => problem);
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
      '{name}: {type}',
      '{name} ({role})',
      '{title}.',
      '船体 {n}',
      '50% 船体',
      '{a, select, x {好?} other {好？}}',
      '船体 （好）',
      '（好） 船体',
      '他说 “好”',
      '船 —— 货',
      '船体-{n}%, 引擎',
      '“好”, 走',
      '“好”.',
      '好。*走* 好',
      '罗斯154, 走',
      '《好》, 走',
      '罗斯154. 走',
      '《好》 走',
      '船体\u00a050%',
      '{n}\u00a0光年',
      '好\u00a0走',
      '孔雀座 δ',
      '孔雀座δ 空间站',
      '船体 -{n}%',
      '船体 ₡{n}',
      '50\u00a0%',
      '{n} %',
      '交易\u00a0-\u00a0{system}',
    ]) {
      expect(typographyProblems(bad), bad).toHaveLength(1);
    }
    expect(
      typographyProblems('“好吗？”等等……{n, number, ::.0}光年——50%（2.3）')
    ).toEqual([]);
  });

  // The rules above fill every placeholder alike, so they can't tell that these
  // may hold Chinese
  it('puts no space before the name of a good, or between two placeholders', () => {
    const spaced = Object.keys(ZH_HANS).filter((key) =>
      /[ \u00a0]\{good\}|\}[ \u00a0]\{/u.test(ZH_HANS[key])
    );
    // Two amounts of money
    expect(spaced).toEqual(['finance.panel.payAllWithFee']);
  });

  // Chinese has no italics, so brackets are all that part an action from speech
  it('puts an action in the middle of speech in brackets', () => {
    const bare = Object.keys(ZH_HANS).filter(
      (key) =>
        !/^\s*\*[^*]*\*$/u.test(ZH_HANS[key]) &&
        ZH_HANS[key].replaceAll(/\*（[^*]*）\*/gu, '').includes('*')
    );
    expect(bare).toEqual([]);
  });

  // The right half of a full-width mark is blank already
  it('has no space added by a component after full-width punctuation', () => {
    const spaced = readdirSync('src', { recursive: true })
      .filter((file) => file.endsWith('.jsx'))
      .flatMap((file) => [
        ...readFileSync(join('src', file), 'utf8').matchAll(
          /\bt\('([^']+)'[^()]*\)\}\s*(?:<\/\w+>)?(?:\{' '\}| \{)/gu
        ),
      ])
      .map(([, key]) => key)
      .filter((key) => /[，。；：！？、）》”’]$/u.test(ZH_HANS[key]));
    expect(spaced).toEqual([]);
  });

  it('holds in every message', () => {
    const problems = Object.entries(ZH_HANS).flatMap(([key, message]) =>
      typographyProblems(message)
        .filter((p) => p !== SPACED_VALUE || !SPACED_VALUE_KEYS.has(key))
        .map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });
});
