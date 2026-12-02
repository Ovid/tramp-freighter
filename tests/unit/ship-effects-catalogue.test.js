import { describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants.js';
import { formatShipEffects, SHIP_EFFECTS } from '@game/utils/ship-effects.js';

const ITEMS = [
  ...Object.entries(SHIP_CONFIG.QUIRKS),
  ...Object.entries(SHIP_CONFIG.UPGRADES),
  ...Object.entries(SHIP_CONFIG.QUEST_UPGRADES),
];

describe('ship effect catalogue', () => {
  it('lists every effect key a quirk or upgrade uses', () => {
    for (const [id, def] of ITEMS) {
      for (const key of Object.keys(def.effects)) {
        expect(SHIP_EFFECTS, `${id}.${key}`).toHaveProperty(key);
      }
    }
  });

  it('labels every value in use', () => {
    for (const [id, def] of ITEMS) {
      for (const [key, value] of Object.entries(def.effects)) {
        const text = SHIP_EFFECTS[key].label(value);
        expect(text, `${id}.${key}`).toMatch(/\S/);
        expect(text, `${id}.${key}`).not.toMatch(/NaN|undefined/);
      }
    }
  });

  it('formatShipEffects emits one line per key in catalogue order', () => {
    const lines = formatShipEffects({
      combatHullDamage: 0.75,
      fuelConsumption: 0.8,
    });
    expect(lines).toEqual([
      'Fuel consumption: -20%',
      'Combat hull damage: -25%',
    ]);
  });
});
