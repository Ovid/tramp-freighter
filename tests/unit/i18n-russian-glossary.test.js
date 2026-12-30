import { describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { translatorFor } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';
import RU from '@i18n/locales/ru/index.js';

import {
  RUSSIAN_PAST_WITHOUT_L as WITHOUT_L,
  shownTexts,
} from '../message-texts.js';

/**
 * One game term, one Russian word, so the player recognises in dialogue what
 * the panels name. Each row is a rejected translation and the one the game
 * uses.
 */
const REJECTED = [
  [/капитанш|капитанк/iu, 'капитан, whoever it is'],
  [/обшивк[аеиоу]й? корпуса/iu, 'корпус (hull)'],
  [/(?<!\p{L})мотор/iu, 'двигатель (engine)'],
  [/горюч/iu, 'топливо (fuel)'],
  [/грузов(?:ой|ого|ом) отсек|багажник/iu, 'трюм (hold)'],
  [
    /накладн|декларац|грузов(?:ая|ой|ую) ведомость/iu,
    'грузовой манифест (cargo manifest)',
  ],
  [/(?<!\p{L})ссуд|(?<!\p{L})займ(?!\p{L})/iu, 'заём (loan)'],
  [
    /таможенн\p{L}+ (?:проверк|инспекци|осмотр)/iu,
    'таможенный досмотр (customs inspection)',
  ],
  [/сигнал\p{L}* о помощи|(?<!\p{L})SOS/iu, 'сигнал бедствия (distress call)'],
  [/система жизнеобеспечени[ея] корабля|жизнеподдержк/iu, 'жизнеобеспечение'],
  [/карт\p{L} зв[её]зд/iu, 'звёздная карта (starmap)'],
  [/кротов\p{L}+ нор|вормхол/iu, 'червоточина (wormhole)'],
  [/(?<!\p{L})(?:мисси[яюией]|вакансии|работодател)/iu, 'заказ (job)'],
  [
    /плат\p{L} за (?:стыковку|причал)|портов\p{L}+ сбор|причальн/iu,
    'сбор за стыковку (docking fee)',
  ],
  [/(?<!\p{L})(?:НПС|НИП|неигров)/iu, 'NPC'],
  [
    /ограниченн\p{L}+ (?:товар|груз)|регулируем/iu,
    'подконтрольный (restricted)',
  ],
  [
    /расширител\p{L}+ дальности|удлинител/iu,
    'усилитель дальности (Range Extender)',
  ],
  [/(?<!\p{L})медикамент|медицинск\p{L}+ товар/iu, 'лекарства (medicine)'],
  [/информационн\p{L}+ брокер|торгов\p{L}+ информацией/iu, 'инфоброкер'],
  [/потайн\p{L}+ отсек|скрыт\p{L}+ отсек/iu, 'тайник (hidden compartment)'],
  [/(?<!\p{L})кредитк|(?<!\p{L})рубл/iu, 'кредиты, ₡'],
  [/апгрейд|модернизаци/iu, 'улучшение (upgrade)'],
  [/(?<!\p{L})(?:Солнечн\p{L}+ систем|Сол(?!\p{L}))/u, 'Солнце (Sol)'],
  [/(?<!\p{L})на Солнц/u, 'у Солнца: nobody lands on it'],
  [
    /Павонис|Центаври(?!\p{L})|Бернард/iu,
    'Дельта Павлина, Альфа Центавра, Барнард',
  ],
  [/(?<!\p{L})(?:Ш[её]пот|Виспер)(?!\p{L})/u, 'Уиспер'],
  [/Внешни\p{L}+ Предел|Дальни\p{L}+ Рубеж/iu, 'Внешние Рубежи (Outer Reach)'],
  // A frontier takes "на"
  [/(?<!\p{L})во? Внешних Рубежах/iu, 'на Внешних Рубежах'],
  [/деликатн\p{L}+ доставк/iu, 'тихая доставка (discreet delivery)'],
  [/с тех пор,? когда/iu, 'с тех времён, когда, or с тех пор, как'],
  // A rescued ship is towed and patched up, so it never perished
  [/корабл\p{L}* (?:погиб|погибн)/iu, 'корабль потерян (lost ship)'],
];

const NAMES =
  'npc|npcName|name|system|systemName|destination|giver|station|good|captainName|ship|shipName|quest|title|tier';

// Every preposition asks for a case, and an inserted name is always in the
// nominative: "в системе {system}", never "в {system}"
const NAME_AFTER_PREPOSITION = new RegExp(
  String.raw`(?<!\p{L})(?:в|во|на|к|ко|у|от|из|до|с|со|для|о|об|за|по|при|через|около|против|без|под|над|перед) \{(?:${NAMES})[,}]`,
  'iu'
);

// "5 {good}" needs the genitive plural, so "{good}: 5"
const COUNTED_GOOD =
  /(?:\{(?:qty|quantity|count|amount|held|needed)[^{}]*\}|\d|единиц\p{L}?)[ \u00a0]\{good[,}]/u;

// An oblique case would show Vasquez's gender: a man's surname declines, a
// woman's doesn't. So would the past tense.
const VASQUEZ_GENDER = new RegExp(
  String.raw`Васкес(?:а|у|ом|е|ы)(?!\p{L})|(?:от|к|у|с|для|о|про|через|за) (?:капитан\p{L}* )?Васкес|Васкес (?:(?:не|уже|всё|ещё|тоже|давно|медленно|тихо) )*\p{L}*(?:[аеёиоуыя]л(?:а|ся|ась)?|шёл|шла|${WITHOUT_L.masculine}|${WITHOUT_L.feminine})(?!\p{L})`,
  'iu'
);

const keysMatching = (pattern) =>
  Object.keys(RU).filter((key) => pattern.test(RU[key]));

describe('Russian wording', () => {
  it.each(REJECTED)('never uses %s: the game says %s', (pattern) => {
    expect(keysMatching(pattern)).toEqual([]);
  });

  it('puts no inserted name after a bare preposition', () => {
    expect(NAME_AFTER_PREPOSITION.test('в {system}')).toBe(true);
    expect(NAME_AFTER_PREPOSITION.test('от {npc}')).toBe(true);
    expect(NAME_AFTER_PREPOSITION.test('в системе {system}')).toBe(false);
    expect(keysMatching(NAME_AFTER_PREPOSITION)).toEqual([]);
  });

  it('counts no inserted good', () => {
    expect(COUNTED_GOOD.test('{qty} {good}')).toBe(true);
    expect(COUNTED_GOOD.test('{good}: {qty}')).toBe(false);
    expect(keysMatching(COUNTED_GOOD)).toEqual([]);
  });

  it('gives Vasquez no gender', () => {
    for (const wrong of [
      'письмо Васкеса',
      'от Васкес',
      'Васкес улыбнулась',
      'Васкес помог',
      'Васкес помогла',
    ]) {
      expect(VASQUEZ_GENDER.test(wrong), wrong).toBe(true);
    }
    expect(VASQUEZ_GENDER.test('Васкес улыбается')).toBe(false);
    expect(
      Object.keys(RU).filter((key) =>
        shownTexts(RU[key], 'ru').some((text) => VASQUEZ_GENDER.test(text))
      )
    ).toEqual([]);
  });

  it('leaves no English sentence untranslated', () => {
    const latin = /[A-Za-z]{2,} [A-Za-z]{2,}/u;
    const same = Object.keys(RU).filter(
      (key) => RU[key] === EN[key] && latin.test(EN[key])
    );
    // The game's name stays in English
    expect(same.sort()).toEqual([
      'app.gameTitle',
      'endgame.credits.title',
      'title.gameName',
    ]);
  });

  it.each(Object.keys(PASSENGER_CONFIG.TYPES))(
    'calls a %s passenger the same on the job board and in the manifest',
    (type) => {
      const t = translatorFor('ru');
      expect(t('cargo.manifest.passengerType', { type })).toBe(
        t('jobs.board.passengerType', { type })
      );
    }
  );
});
