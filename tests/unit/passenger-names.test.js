import { afterEach, describe, expect, it } from 'vitest';

import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { missionText, passengerName } from '@game/mission-text.js';
import { LOCALES, setLocale } from '@i18n/index.js';

const job = (passenger) => ({
  type: 'passenger',
  passenger: { type: 'business', ...passenger },
  requirements: { destination: 0 },
});
const nameOf = (firstName, lastName) =>
  passengerName(job({ firstName, lastName }));

afterEach(() => setLocale('en'));

describe('a generated passenger name', () => {
  it.each([
    ['a Western name', 'ava', 'amir', '艾娃·阿米尔'],
    ['an East Asian name', 'jun', 'tanaka', '田中纯'],
    ['a Western first name', 'ava', 'tanaka', '艾娃·田中'],
    ['a Western last name', 'jun', 'petrov', '纯·彼得罗夫'],
  ])('is written the Chinese way: %s', (_, first, last, expected) => {
    setLocale('zh-Hans');
    expect(nameOf(first, last)).toBe(expected);
    expect(missionText(job({ firstName: first, lastName: last })).title).toBe(
      `载客：${expected}至太阳系`
    );
  });

  it.each([
    ['a Western name', 'ava', 'amir', 'エイヴァ・アミール'],
    ['a Japanese name', 'jun', 'tanaka', '田中ジュン'],
    ['another East Asian name', 'jun', 'chen', 'チェン・ジュン'],
    ['a Western first name', 'ava', 'tanaka', 'エイヴァ・田中'],
    ['a Western last name', 'jun', 'petrov', 'ジュン・ペトロフ'],
  ])('is written the Japanese way: %s', (_, first, last, expected) => {
    setLocale('ja');
    expect(nameOf(first, last)).toBe(expected);
  });

  it.each([
    ['a Western name', 'ava', 'amir', 'Ава Амир'],
    ['an East Asian name', 'jun', 'tanaka', 'Дзюн Танака'],
    ['a man’s Russian surname', 'dmitri', 'petrov', 'Дмитрий Петров'],
    ['a woman’s Russian surname', 'elena', 'petrov', 'Елена Петрова'],
    ['another of them', 'kira', 'volkov', 'Кира Волкова'],
  ])('is written the Russian way: %s', (_, first, last, expected) => {
    setLocale('ru');
    expect(nameOf(first, last)).toBe(expected);
  });

  it('gives every woman’s first name the ending in Russian', () => {
    setLocale('ru');
    const women = PASSENGER_CONFIG.FIRST_NAMES.filter((first) =>
      ['petrov', 'volkov'].every((last) => nameOf(first, last).endsWith('а'))
    );
    // Jun and Quinn suit anyone, so they are among the men's names too
    const mens = PASSENGER_CONFIG.TYPES.business.firstNames;
    expect(women).toEqual(
      PASSENGER_CONFIG.FIRST_NAMES.filter((first) => !mens.includes(first))
    );
  });

  it('reads the same in every language in Latin letters', () => {
    const others = ['ja', 'ru', 'zh-Hans'];
    for (const lang of Object.keys(LOCALES).filter(
      (l) => !others.includes(l)
    )) {
      setLocale(lang);
      expect(nameOf('ava', 'amir'), lang).toBe('Ava Amir');
      expect(nameOf('jun', 'tanaka'), lang).toBe('Jun Tanaka');
    }
  });

  it('keeps a saved name the game has no ids for', () => {
    setLocale('zh-Hans');
    expect(passengerName(job({ name: 'Ada Okafor' }))).toBe('Ada Okafor');
  });

  it('exists for every id in every language, with no two alike', () => {
    const { FIRST_NAMES, LAST_NAMES } = PASSENGER_CONFIG;
    for (const lang of Object.keys(LOCALES)) {
      setLocale(lang);
      const names = FIRST_NAMES.flatMap((first) =>
        LAST_NAMES.map((last) => nameOf(first, last))
      );
      expect(new Set(names).size, lang).toBe(
        FIRST_NAMES.length * LAST_NAMES.length
      );
      if (['ja', 'ru', 'zh-Hans'].includes(lang)) {
        expect(names.filter((name) => /\p{Script=Latin}/u.test(name))).toEqual(
          []
        );
      }
    }
  });
});
