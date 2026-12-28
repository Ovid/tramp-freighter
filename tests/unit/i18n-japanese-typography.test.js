import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { KARMA_CONFIG } from '@game/constants/danger.js';
import { REPUTATION_TIERS } from '@game/constants/npcs.js';
import { CAPTAIN_VASQUEZ_DIALOGUE } from '@game/data/dialogue/captain-vasquez.js';
import { WEI_CHEN_DIALOGUE } from '@game/data/dialogue/wei-chen.js';
import { WHISPER_DIALOGUE } from '@game/data/dialogue/whisper.js';
import { setLocale, withParams } from '@i18n/index.js';
import JA from '@i18n/locales/ja/index.js';

import { shownTexts } from '../message-texts.js';

/**
 * Japanese typography in every message: 「」 quotes, full-width punctuation with
 * no spaces around it, a full-width space after ！ and ？, and double-length
 * ellipses and dashes. Checked on the message's literal text, so ICU syntax is
 * not mistaken for text.
 */

const count = (text, char) => text.split(char).length - 1;

/** Kanji and kana, with the marks that stand among them */
const J = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー々';
const re = (source) => new RegExp(source, 'u');

const SPACED_VALUE =
  'a space between Japanese and a number or a Latin or Greek letter';

// No room for a colon there, so a space parts the label from its value
const SPACED_VALUE_KEYS = new Set([
  'hud.activeMissions.cargoProgress',
  'hud.mobile.fuel',
  'hud.mobile.hull',
  'hud.mobile.engine',
  'hud.mobile.lifeSupport',
]);

/**
 * Each rule: whether a text breaks it, what it means, and whether to check it
 * with Japanese in the placeholders too. The rules about spaces can't be: a
 * placeholder may hold Latin text or a number.
 */
const RULES = [
  [(t) => /['"]/u.test(t), 'a straight quote (use 「 」)'],
  [(t) => /[“”‘’«»]/u.test(t), 'another script’s quotes (use 「 」)'],
  [(t) => count(t, '「') !== count(t, '」'), 'unpaired 「 」'],
  [(t) => count(t, '『') !== count(t, '』'), 'unpaired 『 』'],
  [
    (t) => /『/u.test(t.replaceAll(/「[^」]*」/gu, '')),
    '『 』 outside 「 」 (『 』 is only for a quote inside a quote)',
  ],
  [(t) => /。[」』）]/u.test(t), 'a full stop before a closing mark'],
  [
    (t) =>
      re(`[${J}%」』）…―][,;:!?()]|[,;:!?()][ \u00a0]?[${J}「『（]`).test(t),
    'half-width punctuation (use 、；：！？（）)',
    true,
  ],
  [
    (t) =>
      re(`[${J}%」』）…―]\\.(?![\\d.])|(?<!\\.)\\.[ \u00a0]?[${J}「『（]`).test(
        t
      ),
    'a Latin full stop (use 。)',
    true,
  ],
  [(t) => /，/u.test(t), 'a Chinese comma (use 、)'],
  [
    (t) => t.includes('...') || /(?<!…)…(?!…)/u.test(t),
    'a short ellipsis (use ……)',
  ],
  [
    (t) => /[—–]/u.test(t) || /(?<!―)―(?!―)/u.test(t),
    'another dash (use ――, two U+2015)',
  ],
  [
    (t) => re(`[${J}][ \u00a0]-[ \u00a0]|[ \u00a0]-[ \u00a0][${J}]`).test(t),
    'a spaced hyphen (use ――)',
  ],
  [
    (t) =>
      re(
        `[ \u00a0][、。；：！？」』）…―]|[、。；：！？「『（…―][ \u00a0]|[${J}][ \u00a0][「『（]|[」』）][ \u00a0][${J}]`
      ).test(t),
    'a space beside full-width punctuation',
  ],
  [
    (t) => re(`[${J}][ \u00a0][${J}]`).test(t),
    'a space between Japanese characters',
  ],
  [
    (t) =>
      re(
        `[${J}][ \u00a0][-+−₡]?[\\d\\p{Script=Latin}\\p{Script=Greek}]|[\\d%\\p{Script=Latin}\\p{Script=Greek}][ \u00a0][${J}]`
      ).test(t),
    SPACED_VALUE,
  ],
  [
    (t) => /[！？](?![！？」』）\u3000…―]|$)/u.test(t),
    'no full-width space after ！ or ？ inside a text',
  ],
  [
    (t) => re(`[${J}、。」』）…―]\u3000|\u3000$`).test(t),
    'a full-width space that follows no ！ or ？',
  ],
  [(t) => /[０-９Ａ-Ｚａ-ｚ％]/u.test(t), 'a full-width letter or digit'],
  [(t) => /[\uff66-\uff9f]/u.test(t), 'half-width katakana'],
  [(t) => /\d[ \u00a0]%/u.test(t), 'a space before %'],
];

/** Problems in one message, as readable descriptions */
export function typographyProblems(message) {
  // The dialogue panel removes the asterisks around an action
  const shown = message.replaceAll('*', '');
  const all = shownTexts(shown, 'ja');
  const withJapanese = [...all, ...shownTexts(shown, 'ja', '字')];
  return RULES.filter(([broken, , japaneseToo]) =>
    (japaneseToo ? withJapanese : all).some(broken)
  ).map(([, problem]) => problem);
}

describe('Japanese typography', () => {
  it('catches each rule', () => {
    for (const bad of [
      '彼は"いや"',
      '“いや”',
      '「いや',
      '「『いや」',
      '『いや』',
      '「いや。」',
      '価格:3',
      '良い(はず)',
      '終わり.',
      '良い，はい',
      '待て…',
      '待て...',
      '船—荷',
      '船―荷',
      '交易 - {system}',
      '良い。 次',
      '良い 次',
      '{name}: {type}',
      '{name} ({role})',
      '{title}.',
      '船体 {n}',
      '50% 船体',
      '船体 （良）',
      '船 ―― 荷',
      '行け！走れ',
      '行け。　走れ',
      '１個',
      'ｶﾞｽ',
      '船体\u00a050%',
      '{n}\u00a0光年',
      '50\u00a0%',
    ]) {
      expect(typographyProblems(bad), bad).toHaveLength(1);
    }
    expect(
      typographyProblems(
        '「本当？　待て……」{n, number, ::.0}光年――50%（2.3）！？　次！　*（笑う）*よし！'
      )
    ).toEqual([]);
  });

  // The rules above fill every placeholder alike, so they can't tell that these
  // may hold Japanese
  it('puts no space before the name of a good, or between two placeholders', () => {
    const spaced = Object.keys(JA).filter((key) =>
      /[ \u00a0]\{good\}|\}[ \u00a0]\{/u.test(JA[key])
    );
    // A label with its count, and two amounts of money
    expect(spaced).toEqual([
      'hud.activeMissions.cargoProgress',
      'finance.panel.payAllWithFee',
    ]);
  });

  // Japanese has no italics, so brackets are all that part an action from speech
  it('puts an action in the middle of speech in brackets', () => {
    const bare = Object.keys(JA).filter(
      (key) =>
        !/^\s*\*[^*]*\*$/u.test(JA[key]) &&
        JA[key].replaceAll(/\*（[^*]*）\*/gu, '').includes('*')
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
      .filter((key) => /[、。；：！？）』」]$/u.test(JA[key]));
    expect(spaced).toEqual([]);
  });

  it('holds in every message', () => {
    const problems = Object.entries(JA).flatMap(([key, message]) =>
      typographyProblems(message)
        .filter((p) => p !== SPACED_VALUE || !SPACED_VALUE_KEYS.has(key))
        .map((p) => `${key}: ${p}`)
    );
    expect(problems).toEqual([]);
  });

  // Each message is right alone; another one puts the quote marks around it
  it('holds in every line that is shown inside another message’s 「」', () => {
    const quoted = Object.keys(JA).filter((key) =>
      /^npc\..+\.tip\.|^passenger\..+\.line\.|\.passengerLine$|^game\.config\.okonkwo\./u.test(
        key
      )
    );
    expect(quoted.length).toBeGreaterThan(50);
    expect(
      quoted.filter((key) => typographyProblems(`「${JA[key]}」`).length > 0)
    ).toEqual([]);
  });

  // Each message is right alone; the code adds a remark after the greeting
  it.each([
    ['Wei Chen', WEI_CHEN_DIALOGUE],
    ['Whisper', WHISPER_DIALOGUE],
    ['Vasquez', CAPTAIN_VASQUEZ_DIALOGUE],
  ])('holds in every greeting of %s with a remark added', (_, tree) => {
    setLocale('ja');
    const { VERY_GOOD, GOOD, BAD, VERY_BAD } = KARMA_CONFIG.THRESHOLDS;
    const standings = [
      {},
      { civilians: 100 },
      { civilians: 60 },
      { outlaws: 100 },
      { authorities: 100 },
      { authorities: -100 },
    ];
    const greetings = new Set();
    for (const { min } of Object.values(REPUTATION_TIERS))
      for (const karma of [VERY_GOOD, GOOD, 0, BAD, VERY_BAD])
        for (const factionReps of standings)
          for (const metBefore of [false, true])
            greetings.add(
              withParams({ register: 'tu', captainRegister: 'tu' }, () =>
                tree.greeting.text(min, { karma, factionReps, metBefore })
              )
            );
    expect(
      [...greetings].filter((text) => typographyProblems(text).length > 0)
    ).toEqual([]);
  });
});
