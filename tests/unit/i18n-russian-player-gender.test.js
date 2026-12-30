import { describe, expect, it } from 'vitest';

import RU from '@i18n/locales/ru/index.js';

import { CAPTAINS, catalogFor } from '../captain-forms.js';
import {
  shownTexts,
  RUSSIAN_PAST_WITHOUT_L as WITHOUT_L,
} from '../message-texts.js';
import { isVasquezLine, playerLineKeys } from '../player-lines.js';

/**
 * The player has no gender in the game, so no Russian line may give them one
 * unless they ask for masculine or feminine forms. The past tense, short
 * adjectives, and words such as "сам" all agree after "ты" and "я"; after "вы"
 * they are plural and show nothing. Captain Vasquez has none either.
 * Heuristic: it catches the common shapes, not every one; a line that trips it
 * but is fine goes in ALLOWED.
 */

// A singular past tense, a short adjective or participle, or a pronoun
const PAST = String.raw`\p{L}*(?:[аеёиоуыя]л|ш[её]л|(?:[аеёиоуыя]|ш)л(?:а|ась)|[аеёиоуыя]лся|${WITHOUT_L.masculine}|${WITHOUT_L.feminine})`;
const SHORT = String.raw`(?:готов|должен|должн|уверен|рад|прав|свободен|свободн|здоров|жив|знаком|нужен|нужн|способен|способн|согласен|согласн|счастлив|хорош|похож|занят|осторожен|осторожн|болен|больн|виноват|благодарен|благодарн|сам|один|одн|мёртв|мертв|ранен|\p{L}{3,}(?:ан|ян|ен|ён))а?`;
// The other verbs and particles that may stand between
const BETWEEN = String.raw`(?: (?!и |а |но |что |как |если |он |она |кто )\p{L}+){0,3}?`;

/** A word that agrees with the subject, in the same clause */
const after = (subject) =>
  new RegExp(
    String.raw`(?<!\p{L})${subject}${BETWEEN} (${PAST}|${SHORT})(?!\p{L})`,
    'giu'
  );
/** The same with the word before the subject: "Готов ты?" */
const before = (subject) =>
  new RegExp(
    String.raw`(?<!\p{L})(${PAST}|${SHORT})(?: ли)? ${subject}(?!\p{L})`,
    'giu'
  );
// "Вернулся." with no subject: in a line of the player's own, it is theirs
const NO_SUBJECT = new RegExp(
  String.raw`(?:^|[.!?…«]\s*|—\s)(?:Уже |Не |Ещё не |Просто |Только |Давно )?(${PAST}|(?:готов|рад|уверен|согласен|согласн|должен|должн)а?)(?=[\s,.!?…»]|$)`,
  'giu'
);

// "Вы" takes the plural, so a singular short form after it is a slip
const TO_VY = new RegExp(
  String.raw`(?<!\p{L})вы${BETWEEN} (${SHORT})(?!\p{L})`,
  'giu'
);

// A gendered noun as a form of address: "Привет, приятель."
const VOCATIVE =
  /(?:^|[,.!?…«] ?)(?:(?:мой|моя) )?(друг|приятель|дружище|парень|брат|братец|братишка|старик|сынок|сын мой|сэр|мистер|господин|подруга|подружка|девочка|девушка|сестра|сестрица|сестрёнка|дочка|дочь моя|мэм|мадам|госпожа)(?=\s*[,!?.;…»—]|$)/giu;

// Words the endings above catch that agree with nobody
const NOT_AGREEING = new Set([
  'дела',
  'зал',
  'канал',
  'капитан',
  'материал',
  'обман',
  'океан',
  'план',
  'правила',
  'сигнал',
  'сила',
  'сначала',
  'стол',
  'узел',
  'цена',
  'экран',
  'эридана',
]);

const agreeing = (pattern, text) =>
  [...text.matchAll(pattern)]
    .filter(([, word]) => !NOT_AGREEING.has(word.toLowerCase()))
    .map(([match]) => match.trim());

/** The gendered phrases in one message; player lines also check "я" */
export function playerGenderProblems(message, isPlayerLine) {
  const found = shownTexts(message, 'ru').flatMap((text) => [
    ...agreeing(after('ты'), text),
    ...agreeing(before('ты'), text),
    ...agreeing(TO_VY, text),
    ...(isPlayerLine
      ? [
          ...agreeing(after('я'), text),
          ...agreeing(before('я'), text),
          ...agreeing(NO_SUBJECT, text),
        ]
      : []),
    ...[...text.matchAll(VOCATIVE)].map(([match]) => match.trim()),
  ]);
  // The options of a choice share the text around it
  return [...new Set(found)];
}

/** Which gender a phrase found above gives, by the word that agrees */
function genderOf(phrase) {
  const words = phrase.toLowerCase().match(/\p{L}+/gu) ?? [];
  return words.some(
    (word) =>
      word !== 'я' &&
      word !== 'моя' &&
      (/^(?:дочь|мэм)$/u.test(word) ||
        new RegExp(
          String.raw`^(?:\p{L}*(?:[аеёиоуыя]|ш)л(?:а|ась)|\p{L}*${WITHOUT_L.feminine}|${SHORT}а|подруга|подружка|девочка|девушка|сестра|сестрица|сестрёнка|дочка|мадам|госпожа)$`,
          'u'
        ).test(word))
  )
    ? 'feminine'
    : 'masculine';
}

// Lines the heuristic flags that do not describe the player, each with why
/** @type {Map<string, string>} */
const ALLOWED = new Map();

describe('Russian never gives the player a gender', () => {
  it('catches each shape', () => {
    const npc = (text) => playerGenderProblems(text, false);
    const player = (text) => playerGenderProblems(text, true);
    expect(npc('Ты вернулся.')).toEqual(['Ты вернулся']);
    expect(npc('Ты уже всё решила?')).toEqual(['Ты уже всё решила']);
    expect(npc('Ты помог мне.')).toEqual(['Ты помог']);
    expect(npc('Ты спасла их.')).toEqual(['Ты спасла']);
    expect(npc('Ты готов?')).toEqual(['Ты готов']);
    expect(npc('Готова ты?')).toEqual(['Готова ты']);
    expect(npc('Вы уверена?')).toEqual(['Вы уверена']);
    expect(npc('Привет, приятель.')).toEqual([', приятель']);
    expect(player('Я проверил трюм.')).toEqual(['Я проверил']);
    expect(player('Вернулась с грузом.')).toEqual(['Вернулась']);
    expect(player('Согласен.')).toEqual(['Согласен']);
    // The end of an option is the end of what the player reads
    expect(
      npc('{register, select, tu {Привет, друг} other {Добрый день}}')
    ).toEqual([', друг']);
    // The plural after "вы" agrees with anyone
    expect(npc('Вы готовы? Вы вернулись.')).toEqual([]);
    expect(npc('Ты знаешь, что он ушёл.')).toEqual([]);
    // An NPC may describe themselves; only the player's lines and Vasquez's
    // are checked
    expect(npc('Я устал.')).toEqual([]);
    expect(player('Мне пора. Согласие есть. Я за.')).toEqual([]);
  });

  // What each captain reads; one who asked for no form is given no gender,
  // with or without a name
  const problemsFor = (captain) => {
    const playerLines = playerLineKeys(RU);
    return Object.entries(catalogFor(RU, captain))
      .filter(([key]) => !ALLOWED.has(key))
      .flatMap(([key, message]) =>
        // Vasquez, like the player, may not say "I am" with a gender
        playerGenderProblems(
          message,
          playerLines.has(key) || isVasquezLine(key)
        ).map((problem) => ({ key, problem }))
      );
  };

  it.each(CAPTAINS.filter(({ form }) => form === 'neutral'))(
    'holds in every message by default (named: $named)',
    (captain) => {
      expect(problemsFor(captain)).toEqual([]);
    }
  );

  it.each(CAPTAINS.filter(({ form }) => form !== 'neutral'))(
    'keeps to the $form forms once the player asks for them (named: $named)',
    (captain) => {
      const other = captain.form === 'masculine' ? 'feminine' : 'masculine';
      expect(
        problemsFor(captain).filter(
          ({ problem }) => genderOf(problem) === other
        )
      ).toEqual([]);
    }
  );

  it.each([
    ['Ты вернулся', 'masculine'],
    ['Ты вернулась', 'feminine'],
    ['Ты готов', 'masculine'],
    ['Ты готова', 'feminine'],
    ['я пришла', 'feminine'],
    ['Ты привёз', 'masculine'],
    ['Ты привезла', 'feminine'],
    [', сэр', 'masculine'],
    [', мэм', 'feminine'],
    ['дочь моя', 'feminine'],
  ])('tells that "%s" is %s', (phrase, gender) => {
    expect(genderOf(phrase)).toBe(gender);
  });

  it('checks the answer to Tanaka before the Pavonis run as the player', () => {
    const playerLines = playerLineKeys(RU);
    for (const key of [
      'endgame.pavonisRun.confirm',
      'endgame.pavonisRun.notYet',
    ]) {
      expect(
        playerGenderProblems('ДА, Я ГОТОВ', playerLines.has(key)),
        key
      ).toEqual(['Я ГОТОВ']);
    }
  });

  it('allows only lines that still need it', () => {
    const playerLines = playerLineKeys(RU);
    const stale = [...ALLOWED.keys()].filter(
      (key) =>
        !(key in RU) ||
        playerGenderProblems(
          RU[key],
          playerLines.has(key) || isVasquezLine(key)
        ).length === 0
    );
    expect(stale).toEqual([]);
  });
});
