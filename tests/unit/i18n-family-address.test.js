import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { ALL_NPCS, FATHER_OKONKWO } from '@game/data/npc-data.js';

import { FAMILIAR, FORMAL } from '../indonesian-address.js';
import { JA_PLAIN, JA_POLITE } from '../japanese-address.js';
import { playerLineKeys } from '../player-lines.js';
import { TRANSLATIONS } from '../translations.js';

/**
 * NPC and captain address each other as their registers say: familiar at the
 * family tier, formal below it where both registers are formal. Narration
 * (outside the quotes in a line that quotes speech) keeps the narrator's form.
 */

/**
 * Per language: its quote marks, and words only a familiar or only a formal
 * speaker says. A language that doesn't use register has no entry.
 */
const ADDRESS = {
  de: {
    quotes: ['„', '“'],
    // At the start of a sentence Sie and Ihr can also mean she, they, or her,
    // so they count only after another word. Ihnen counts anywhere
    formal:
      /(?<=[\p{L}\d,;–] )(?:Sie|Ihnen|Ihr(?:e[mnrs]?)?)(?!\p{L})|(?<!\p{L})Ihnen(?!\p{L})/u,
    familiar: /(?<!\p{L})(?:du|dich|dir|dein(?:e[mnrs]?)?|euch)(?!\p{L})/iu,
  },
  fr: {
    quotes: ['«', '»'],
    // A bare imperative ("Laissez-moi") is vous without saying the word, so
    // any verb in -ez counts; the lookahead lists words in -ez that are not
    formal:
      /(?<!\p{L})(?:vous|votre|vos|dites|faites|êtes|(?!(?:chez|assez|nez|Vasquez|Rodriguez)(?!\p{L}))\p{L}+ez)(?!\p{L})/iu,
    familiar: /(?<!\p{L})(?:tu|toi|ton|tes|t’\p{L}+)(?!\p{L})/iu,
  },
  es: {
    quotes: ['“', '”'],
    // Su, le, and a verb in the third person can be about someone else, so
    // only forms that can't be are listed
    formal:
      /(?<!\p{L})(?:usted|(?:déje|háble|cuénte|díga|permíta|considére|instále|piénse)(?:me|l[oae])|deme|delo|cuídese|siéntese|niéguese)(?!\p{L})/iu,
    familiar:
      /(?<!\p{L})(?:tú|ti|te|tu|tus|contigo|eres|estás|tienes|puedes|quieres|has|sabes|pareces|inspiras|déjame|háblame|cuéntame|dime|dame)(?!\p{L})/iu,
  },
  id: {
    quotes: ['“', '”'],
    formal: FORMAL,
    familiar: FAMILIAR,
  },
  // Politeness is in the verb, not in a word for "you"
  ja: {
    quotes: ['「', '」'],
    formal: JA_POLITE,
    familiar: JA_PLAIN,
  },
  ru: {
    quotes: ['«', '»'],
    // An imperative or a verb may stand without вы; the lookahead lists nouns
    // that end like one
    formal:
      /(?<!\p{L})(?:вы|вас|вам|вами|ваш\p{L}*|(?!(?:орбит|кредит|лимит|элит|бюджет|пакет|планет|ракет|газет|свет|совет|ответ|лет|полёт|счет|счёт|авторитет|приоритет|секрет|предмет|кабинет|этикет|транзит|дефицит|магнит|визит|сорт)[еи])\p{L}+(?:[ие]те|ёте|йте)(?:сь)?)(?!\p{L})/iu,
    familiar:
      /(?<!\p{L})(?:ты|тебя|тебе|тобой|тво(?:й|я|ё|и|его|ей|ему|ю|им|ём|их|ими)|(?!лишь)\p{L}+[еёи]шь(?:ся)?)(?!\p{L})/iu,
  },
  'zh-Hans': {
    quotes: ['“', '”'],
    formal: /您/u,
    // 你们 is more than one person, whoever is speaking
    familiar: /你(?!们)/u,
  },
};

/** Any message, formatted with both registers set to form */
const format = (message, lang, form) =>
  String(
    new IntlMessageFormat(message, lang).format(
      // Every other placeholder gets a number: enough to format any message
      new Proxy(
        { register: form, captainRegister: form },
        {
          has: () => true,
          get: (target, name) => (name in target ? target[name] : 1),
        }
      )
    )
  );

/**
 * The spoken part: inside the quotes when the line mixes narration and speech,
 * else all of it. Narrated lines open or close with a quote; one only in the
 * middle is the speaker quoting a word.
 */
const speech = (text, [open, close]) => {
  // Spanish puts the full stop after the closing quote
  const trimmed = text.trim().replace(/\.$/u, '');
  return trimmed.startsWith(open) || trimmed.endsWith(close)
    ? [...trimmed.matchAll(new RegExp(`${open}([^${close}]*)${close}`, 'gu'))]
        .map(([, quoted]) => quoted)
        .join(' ')
    : trimmed;
};

// An NPC with a family greeting shows these only below family
const BELOW_FAMILY_GREETING =
  /\.greeting\.(?:trusted|friendly|warm|neutral|cold|hostile)$/u;
const FAMILY_ONLY = /\.family$/u;

const spokenBy = (id, key) =>
  key.startsWith(`dialogue.${id}.`) ||
  key.startsWith(`npc.${id}.tip.`) ||
  (id === FATHER_OKONKWO.id && key.startsWith('game.config.okonkwo.'));

const formalNpcs = ALL_NPCS.filter(
  (npc) => npc.register === 'vous' && npc.captainRegister === 'vous'
);

// They say tú or tu; the captain answers formally
const formalCaptain = ALL_NPCS.filter(
  (npc) => npc.register !== 'vous' && npc.captainRegister === 'vous'
);

// Lines any NPC can say, such as dialogue.faction.*: they follow the speaker's
// form too, but no NPC's id is in the key. Chosen by key as well as by select:
// a translator who forgets the select is the mistake to catch
const sharedLines = (catalog) =>
  Object.keys(catalog).filter(
    (key) =>
      (/^(?:dialogue\.|game\.mission\.cole\.)/.test(key) ||
        /\{(?:register|captainRegister),/u.test(catalog[key])) &&
      !ALL_NPCS.some((npc) => spokenBy(npc.id, key))
  );

describe('forms of address in Indonesian', () => {
  it.each(['Andalah', 'Andakah', 'Andapun', 'Siapa Anda?'])(
    'counts %s as formal',
    (text) => expect(text).toMatch(FORMAL)
  );

  it.each(['kamulah', 'Kaukah', 'kapalmulah', 'kaulihat', 'ilmumu'])(
    'counts %s as familiar',
    (text) => expect(text).toMatch(FAMILIAR)
  );

  it.each(['tamunya', 'Bertemulah', 'ilmu semu', 'kaum', 'kausnya', 'kami'])(
    'does not count %s',
    (text) => expect(text).not.toMatch(FAMILIAR)
  );
});

describe('forms of address in Japanese', () => {
  it.each([
    'そうです。',
    '行きますか？',
    '知りません',
    'お待ちください。',
    '始めましょう',
    'ございました。',
    'いらっしゃいませ。',
    '言っていましたね。',
    'いい走りでしたよ。',
    'お待ちくださいね。',
    'そうですよね。',
    '行きましたの？',
  ])('counts %s as polite and not plain', (text) => {
    expect(text).toMatch(JA_POLITE);
    expect(text).not.toMatch(JA_PLAIN);
  });

  it.each([
    'そうだ。',
    '行くよ。',
    '見てくれ！',
    'お前か',
    '君の船',
    '何が要る？',
    'いいか？',
    '危ないぞ',
    '分かってるな？',
    'そうなんだ。',
    '行くんだ。',
    'もう行った？',
    '何が要らない？',
    'もう話したか？',
    '一人でいるのか？',
    '行ったよ。',
    '来たな。',
    'もう着いたぞ。',
    'いいね。',
    '行くね。',
    'だよね。',
    'するの？',
    '行ったの？',
    '大丈夫か？',
    '飲むか？',
    '行こうか？',
    '昔のままだ。',
    'あなただ。',
    'ますます危険だ。',
  ])('counts %s as plain and not polite', (text) => {
    expect(text).toMatch(JA_PLAIN);
    expect(text).not.toMatch(JA_POLITE);
  });

  it.each([
    '目を覚ます。',
    'まだ。',
    '返済。今日。',
    '本を読んだ。',
    'はい？',
    'あなた？',
    'また？',
    'またね。',
    'どうぞ。',
    'あなたの？',
    '何か？',
    'どなたか？',
    '今はまだ。',
    '子供ですら知っている。',
  ])('counts %s as neither', (text) => {
    expect(text).not.toMatch(JA_PLAIN);
    expect(text).not.toMatch(JA_POLITE);
  });

  it('checks the ending of every quoted passage, not only the last', () => {
    expect(
      speech('「行くよ」田中は船を見る。「行きます」', ADDRESS.ja.quotes)
    ).toMatch(JA_PLAIN);
  });
});

describe.each(Object.entries(ADDRESS))('forms of address in %s', (lang, r) => {
  const catalog = TRANSLATIONS[lang];

  const offending = (id, form, wrong, shown) =>
    Object.keys(catalog).filter(
      (key) =>
        spokenBy(id, key) &&
        shown(key) &&
        wrong.test(speech(format(catalog[key], lang, form), r.quotes))
    );

  it.each(ALL_NPCS.map((npc) => npc.id))('%s: familiar at family', (id) => {
    const hasFamilyGreeting = `dialogue.${id}.greeting.family` in catalog;
    expect(
      offending(
        id,
        'tu',
        r.formal,
        (key) => !(hasFamilyGreeting && BELOW_FAMILY_GREETING.test(key))
      )
    ).toEqual([]);
  });

  it.each(formalNpcs.map((npc) => npc.id))('%s: formal below it', (id) => {
    expect(
      offending(id, 'vous', r.familiar, (key) => !FAMILY_ONLY.test(key))
    ).toEqual([]);
  });

  it.each(formalCaptain.map((npc) => npc.id))(
    '%s: the captain is formal below it',
    (id) => {
      const playerLines = playerLineKeys(catalog);
      expect(
        offending(
          id,
          'vous',
          r.familiar,
          (key) => playerLines.has(key) && !FAMILY_ONLY.test(key)
        )
      ).toEqual([]);
    }
  );

  // The Pavonis run opens only at the family tier, and its screen passes no
  // register, so the catalog itself must hold the familiar form
  it('Tanaka is familiar on the last screen before the run', () => {
    const said = ['warning', 'areYouSure'].map((line) =>
      speech(
        format(catalog[`endgame.pavonisRun.${line}`], lang, 'tu'),
        r.quotes
      )
    );
    expect(said.filter((text) => r.formal.test(text))).toEqual([]);
  });

  it.each([
    ['tu', r.formal],
    ['vous', r.familiar],
  ])('lines any NPC can say keep to %s', (form, wrong) => {
    const shared = sharedLines(catalog);
    expect(shared).toContain('dialogue.faction.karma.good.lawful');
    expect(
      shared.filter((key) =>
        wrong.test(speech(format(catalog[key], lang, form), r.quotes))
      )
    ).toEqual([]);
  });
});
