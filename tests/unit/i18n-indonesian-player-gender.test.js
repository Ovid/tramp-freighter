import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';

import { ALL_NPCS } from '@game/data/npc-data.js';
import ID from '@i18n/locales/id/index.js';

import { CAPTAINS, catalogFor } from '../captain-forms.js';
import { FAMILIAR } from '../indonesian-address.js';
import { shownTexts } from '../message-texts.js';

/**
 * The player has no gender in the game, so by default no Indonesian line may
 * give them one. Indonesian marks it only in nouns and terms of address
 * (Pak, Bu, Mas, Mbak), and dia is anyone. Pak and Bu are also formal, so
 * they never stand in a line that says kamu.
 */

const GENDERED =
  /(?<!\p{L})(?:Pak|Bapak|Bu|Ibu|Mas|Mbak|Bang|Kak|Tuan|Nyonya|Nona|pria|wanita|laki-laki|lelaki|perempuan|putra(?:ku)?|putri(?:ku)?|saudara(?:ku)?|saudari(?:ku)?|raja|ratu)(?!\p{L})/giu;

// People other than the player, whose gender the game gives. Each is named in
// full, since a line could call the player "seorang perempuan" too
const OTHERS =
  /(?:Pak|Tuan|Tn\.) (?:Cole|Lisle)|seorang (?:perempuan ber(?:helm|baju)|laki-laki ber(?:nama|sandar))|putri perancangnya/giu;

/** The words in one message that give someone a gender */
export const genderProblems = (message) => [
  ...new Set(
    shownTexts(message, 'id').flatMap(
      (text) => text.replace(OTHERS, '').match(GENDERED) ?? []
    )
  ),
];

// Lines that name a gender but not the player's, each with why
/** @type {Map<string, string>} */
const ALLOWED = new Map([
  ['components.captainForm.masculine', 'names the form in the picker'],
  ['components.captainForm.feminine', 'names the form in the picker'],
]);

const neutral = CAPTAINS.filter(({ form }) => form === 'neutral');

const FORMAL_ADDRESS =
  /(?<!\p{L})(?:Pak|Bapak|Bu|Ibu)(?! (?:Bos|Cole))(?!\p{L})/u;

const format = (message, register) =>
  String(
    new IntlMessageFormat(message, 'id').format(
      new Proxy(
        { register, captainRegister: register },
        { has: () => true, get: (given, name) => given[name] ?? 2 }
      )
    )
  );

describe('Indonesian never gives the player a gender', () => {
  it('catches each shape, and lets other people have one', () => {
    expect(genderProblems('Selamat datang, Pak.')).toEqual(['Pak']);
    expect(genderProblems('{a, select, x {Halo, Mbak} other {Halo}}')).toEqual([
      'Mbak',
    ]);
    expect(genderProblems('Saudaraku, masuklah.')).toEqual(['Saudaraku']);
    expect(genderProblems('Kamu lelaki jujur.')).toEqual(['lelaki']);
    expect(genderProblems('Kamu seorang perempuan tangguh.')).toEqual([
      'perempuan',
    ]);
    expect(
      genderProblems('Pak Cole dan seorang perempuan berhelm proyek.')
    ).toEqual([]);
    expect(genderProblems('Dia membawa masker, Kapten.')).toEqual([]);
  });

  it.each(neutral)('holds in every message (named: $named)', (captain) => {
    expect(
      Object.entries(catalogFor(ID, captain))
        .filter(([key]) => !ALLOWED.has(key))
        .flatMap(([key, message]) =>
          genderProblems(message).map((word) => `${key}: ${word}`)
        )
    ).toEqual([]);
  });

  it('allows only lines that still need it', () => {
    const catalog = catalogFor(ID, neutral[0]);
    expect(
      [...ALLOWED.keys()].filter((key) => !genderProblems(catalog[key]).length)
    ).toEqual([]);
  });
});

describe('Indonesian terms of address', () => {
  it.each(['Pak', 'Bapak', 'Bu', 'Ibu'])('counts %s as formal', (word) => {
    expect(`Kamu siap, ${word}?`).toMatch(FORMAL_ADDRESS);
  });

  // The game joins some of these lines to others that say kamu
  it('gives casual characters Mas and Mbak, never Pak or Bu', () => {
    const casual = ALL_NPCS.filter((npc) => npc.register === 'tu');
    expect(
      Object.keys(ID).filter(
        (key) =>
          casual.some(
            ({ id }) =>
              key.startsWith(`dialogue.${id}.`) ||
              key.startsWith(`npc.${id}.tip.`)
          ) &&
          shownTexts(ID[key], 'id').some((text) => FORMAL_ADDRESS.test(text))
      )
    ).toEqual([]);
  });

  it.each(CAPTAINS.filter(({ form }) => form !== 'neutral'))(
    'never puts Pak or Bu in a line that says kamu ($form, named: $named)',
    (captain) => {
      const mixed = Object.entries(catalogFor(ID, captain)).flatMap(
        ([key, message]) =>
          ['tu', 'vous']
            .map((register) => format(message, register))
            .filter((text) => FORMAL_ADDRESS.test(text) && FAMILIAR.test(text))
            .map((text) => `${key}: ${text}`)
      );
      expect(mixed).toEqual([]);
    }
  );
});
