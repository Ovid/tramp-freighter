import { readdirSync, readFileSync } from 'node:fs';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { KARMA_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import {
  formatShipEffects,
  getLuckyNegateChance,
  SHIP_EFFECTS,
} from '@game/utils/ship-effects.js';

const ITEMS = [
  ...Object.entries(SHIP_CONFIG.QUIRKS),
  ...Object.entries(SHIP_CONFIG.UPGRADES),
  ...Object.entries(SHIP_CONFIG.QUEST_UPGRADES),
];
/** @param {string} id */
const text = (id) =>
  id in SHIP_CONFIG.QUIRKS ? quirkText(id) : upgradeText(id);

function gameSource(dir = 'src/game') {
  return readdirSync(dir, { withFileTypes: true })
    .map((e) =>
      e.isDirectory()
        ? gameSource(join(dir, e.name))
        : /\.jsx?$/.test(e.name)
          ? readFileSync(join(dir, e.name), 'utf8')
          : ''
    )
    .join('\n');
}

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

  it('shows Dump Cargo fuel in the same units as the combat panel', () => {
    expect(formatShipEffects({ dumpCargoFuel: 5 })).toEqual([
      'Dump Cargo fuel cost: +5',
    ]);
  });

  it('keeps numbers out of hand-written text', () => {
    for (const [id] of ITEMS) {
      for (const field of ['description', 'tradeoff', 'flavor']) {
        const value = text(id)[field];
        if (value != null) {
          expect(value, `${id}.${field}`).not.toMatch(/\d/);
        }
      }
    }
  });

  it('writes every description as a full sentence', () => {
    for (const [id] of ITEMS) {
      expect(text(id).description, `${id}.description`).toMatch(/[.!?]$/);
    }
  });

  it('every catalogue key is read by game code', () => {
    const source = gameSource();
    for (const key of Object.keys(SHIP_EFFECTS)) {
      // Prettier may wrap the key onto the next line
      const reader = new RegExp(
        `(?:getShipEffect(?:Sources)?|hasShipEffect)\\(\\s*'${key}'`
      );
      expect(reader.test(source), key).toBe(true);
    }
  });
});

describe('getLuckyNegateChance', () => {
  it('is zero without Lucky Ship, whatever the karma', () => {
    expect(getLuckyNegateChance([], [], KARMA_CONFIG.MAX)).toBe(0);
  });

  it('adds the karma bonus to Lucky Ship and clamps to [0, 1]', () => {
    const base = SHIP_CONFIG.QUIRKS.lucky_ship.effects.luckyNegate;
    expect(
      getLuckyNegateChance(['lucky_ship'], [], KARMA_CONFIG.MAX)
    ).toBeCloseTo(
      base + KARMA_CONFIG.MAX * KARMA_CONFIG.LUCKY_SHIP_KARMA_SCALE
    );
    expect(getLuckyNegateChance(['lucky_ship'], [], KARMA_CONFIG.MIN)).toBe(0);
  });
});
