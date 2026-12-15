import { describe, expect, it } from 'vitest';

import {
  COMMODITY_TYPES,
  MISSION_CARGO_TYPES,
  SHIP_CONFIG,
} from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';
import {
  goodName,
  ownStarName,
  quirkText,
  starName,
  upgradeText,
} from '@game/utils/display-names.js';
import { setLocale } from '@i18n/index.js';

const ALL_GOODS = [
  ...COMMODITY_TYPES,
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
  'sealed_package',
];
const BARNARDS_ID = 4;

describe('display names', () => {
  it('names every star and good in both languages', () => {
    for (const lang of ['en', 'fr']) {
      setLocale(lang);
      for (const star of STAR_DATA) {
        expect(starName(star.id)).not.toBe('');
        if (star.starName) expect(ownStarName(star.id)).not.toBe('');
      }
      for (const good of ALL_GOODS) expect(goodName(good)).not.toBe('');
    }
  });

  it('matches the English names the game showed before', () => {
    for (const star of STAR_DATA) {
      expect(starName(star.id)).toBe(star.name);
      if (star.starName) expect(ownStarName(star.id)).toBe(star.starName);
    }
    expect(goodName('registered_freight')).toBe('Registered Freight');
  });

  it('uses the French name where one is established', () => {
    setLocale('fr');
    expect(starName(BARNARDS_ID)).toBe('Étoile de Barnard');
    expect(goodName('grain')).toBe('Céréales');
  });
});

describe('upgrade and quirk text', () => {
  const upgradeIds = [
    ...Object.keys(SHIP_CONFIG.UPGRADES),
    ...Object.keys(SHIP_CONFIG.QUEST_UPGRADES),
  ];
  const quirkIds = Object.keys(SHIP_CONFIG.QUIRKS);

  it('matches the English the data held, for every id', () => {
    for (const id of upgradeIds) {
      const data = { ...SHIP_CONFIG.UPGRADES, ...SHIP_CONFIG.QUEST_UPGRADES }[
        id
      ];
      expect(upgradeText(id)).toEqual({
        name: data.name,
        description: data.description,
        tradeoff: data.tradeoff,
      });
    }
    for (const id of quirkIds) {
      const { name, description, flavor } = SHIP_CONFIG.QUIRKS[id];
      expect(quirkText(id)).toEqual({ name, description, flavor });
    }
  });

  it('is French after a switch', () => {
    setLocale('fr');
    expect(upgradeText('medical_bay').name).toBe('Infirmerie');
    expect(quirkText('lucky_ship').name).toBe('Vaisseau chanceux');
  });
});
