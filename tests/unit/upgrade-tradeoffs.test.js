import { describe, expect, it } from 'vitest';

import { COMBAT_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

import { createRealGame } from '../test-utils.js';

function ship(upgrades) {
  const game = createRealGame({ seed: 'tradeoffs' });
  game.state.ship.quirks = [];
  game.state.ship.upgrades = upgrades;
  game.state.ship.engine = 100;
  game.state.player.karma = 0;
  return game;
}

describe('upgrade tradeoffs', () => {
  it('Extended Fuel Tank takes more combat hull damage', () => {
    const { failure } = ship(['extended_tank']).getCombatHullDamage().evasive;
    expect(failure).toBe(
      Math.round(
        COMBAT_CONFIG.EVASIVE.FAILURE_HULL_DAMAGE *
          SHIP_CONFIG.UPGRADES.extended_tank.effects.combatHullDamage
      )
    );
  });

  it('Expanded Cargo Hold lowers evasive odds, with a named penalty', () => {
    const odds = ship(['expanded_hold']).getCombatOdds({}).evasive;
    expect(odds.finalChance).toBeCloseTo(
      COMBAT_CONFIG.EVASIVE.BASE_CHANCE +
        SHIP_CONFIG.UPGRADES.expanded_hold.effects.evasiveChance
    );
    expect(odds.modifiers).toContainEqual(
      expect.objectContaining({
        name: 'Expanded Cargo Hold Upgrade',
        type: 'penalty',
      })
    );
  });

  it('Efficient Drive lowers evasive odds: efficiency, not speed', () => {
    const odds = ship(['efficient_drive']).getCombatOdds({}).evasive;
    expect(odds.finalChance).toBeLessThan(COMBAT_CONFIG.EVASIVE.BASE_CHANCE);
    expect(odds.modifiers).toContainEqual(
      expect.objectContaining({
        name: 'Efficient Drive System Upgrade',
        type: 'penalty',
      })
    );
  });
});
