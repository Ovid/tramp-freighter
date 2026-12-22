import { describe, expect, it } from 'vitest';

import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { STAR_DATA } from '@game/data/star-data.js';
import {
  goodName,
  ownStarName,
  quirkText,
  starName,
  upgradeText,
} from '@game/utils/display-names.js';
import { LOCALES, setLocale } from '@i18n/index.js';

const ALL_GOODS = [
  ...COMMODITY_TYPES,
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
  'sealed_package',
];
const BARNARDS_ID = 4;
const SIRIUS_ID = 7;

describe('display names', () => {
  it('names every star and good in every language', () => {
    for (const lang of Object.keys(LOCALES)) {
      setLocale(lang);
      for (const star of STAR_DATA) {
        expect(starName(star.id)).not.toBe('');
        expect(ownStarName(star.id)).not.toBe('');
      }
      for (const good of ALL_GOODS) expect(goodName(good)).not.toBe('');
    }
  });

  it('matches the English names the game showed before', () => {
    expect(starName(BARNARDS_ID)).toBe("Barnard's Star");
    expect(starName(SIRIUS_ID)).toBe('Sirius');
    expect(ownStarName(SIRIUS_ID)).toBe('Sirius A');
    // A star with no group name is its own name
    expect(ownStarName(BARNARDS_ID)).toBe("Barnard's Star");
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

  it('has text for every id, and a tradeoff only where one exists', () => {
    for (const id of upgradeIds) {
      const { name, description, tradeoff } = upgradeText(id);
      expect(name, id).toBeTruthy();
      expect(description, id).toBeTruthy();
      expect(tradeoff === null, id).toBe(id === 'advanced_sensors');
    }
    for (const id of quirkIds) {
      const { name, description, flavor } = quirkText(id);
      expect([name, description, flavor].every(Boolean), id).toBe(true);
    }
    expect(upgradeText('medical_bay')).toEqual({
      name: 'Medical Bay',
      description: 'Slower life support degradation.',
      tradeoff: 'Takes up cargo space.',
    });
  });

  it('is French after a switch', () => {
    setLocale('fr');
    expect(upgradeText('medical_bay').name).toBe('Infirmerie');
    expect(quirkText('lucky_ship').name).toBe('Vaisseau chanceux');
  });
});
