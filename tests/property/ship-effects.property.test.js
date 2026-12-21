import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants/ship.js';
import {
  getShipEffect,
  hasShipEffect,
  SHIP_EFFECTS,
} from '@game/utils/ship-effects.js';

// Property: getShipEffect folds every installed item's value with its
// key's combine rule.
// Validates: docs/plans/2026-12-02-ship-effects-design.md#section-1-the-effect-catalogue

const QUIRK_IDS = Object.keys(SHIP_CONFIG.QUIRKS);
const UPGRADE_IDS = [
  ...Object.keys(SHIP_CONFIG.UPGRADES),
  ...Object.keys(SHIP_CONFIG.QUEST_UPGRADES),
];
const upgradeDef = (id) =>
  SHIP_CONFIG.UPGRADES[id] ?? SHIP_CONFIG.QUEST_UPGRADES[id];

function installedValues(key, quirks, upgrades) {
  return [
    ...quirks.map((id) => SHIP_CONFIG.QUIRKS[id].effects[key]),
    ...upgrades.map((id) => upgradeDef(id).effects[key]),
  ].filter((v) => v !== undefined);
}

describe('getShipEffect', () => {
  it('folds installed values by combine rule', () => {
    fc.assert(
      fc.property(
        fc.subarray(QUIRK_IDS),
        fc.subarray(UPGRADE_IDS),
        (quirks, upgrades) => {
          for (const [key, { combine }] of Object.entries(SHIP_EFFECTS)) {
            const values = installedValues(key, quirks, upgrades);
            const read = combine === 'flag' ? hasShipEffect : getShipEffect;
            const actual = read(key, quirks, upgrades);
            if (combine === 'multiply') {
              expect(actual).toBeCloseTo(values.reduce((a, b) => a * b, 1));
            } else if (combine === 'add') {
              expect(actual).toBeCloseTo(values.reduce((a, b) => a + b, 0));
            } else {
              expect(actual).toBe(values.some(Boolean));
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('returns the identity for an empty ship', () => {
    const identity = { multiply: 1, add: 0, flag: false };
    for (const [key, { combine }] of Object.entries(SHIP_EFFECTS)) {
      const read = combine === 'flag' ? hasShipEffect : getShipEffect;
      expect(read(key, [], [])).toBe(identity[combine]);
    }
  });

  it('throws on a key the catalogue does not list', () => {
    expect(() => getShipEffect('noSuchKey', [], [])).toThrow(
      'Unknown ship effect'
    );
  });

  it('refuses a flag key', () => {
    expect(() => getShipEffect('eventVisibility', [], [])).toThrow(
      'Ship effect eventVisibility is a flag; use hasShipEffect'
    );
  });
});

describe('hasShipEffect', () => {
  it('is true only when an installed item has the flag', () => {
    expect(hasShipEffect('eventVisibility', [], ['advanced_sensors'])).toBe(
      true
    );
    expect(hasShipEffect('eventVisibility', [], [])).toBe(false);
  });

  it('refuses a key that is not a flag', () => {
    expect(() => hasShipEffect('fuelCapacity', [], [])).toThrow(
      'Ship effect fuelCapacity is not a flag; use getShipEffect'
    );
  });
});
