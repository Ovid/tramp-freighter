import { describe, expect, it } from 'vitest';

import {
  COMBAT_CONFIG,
  INSPECTION_CONFIG,
  SHIP_CONFIG,
} from '@game/constants.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { calculateInspectionAnalysis } from '@features/danger/inspectionUtils.js';

import { createTestGame } from '../test-utils.js';

function computeInspectionRng(daysElapsed, currentSystem) {
  const seed = buildEncounterSeed(daysElapsed, currentSystem, 'inspection');
  return new SeededRandom(seed).next();
}

function findDayForRng(systemId, predicate) {
  for (let d = 0; d < 1000; d++) {
    if (predicate(computeInspectionRng(d, systemId))) return d;
  }
  throw new Error(`No day in 0..999 satisfies the predicate for ${systemId}`);
}

describe('Sticky Cargo Seal', () => {
  it('lowers the chance inspectors find hidden cargo', () => {
    const game = createTestGame();
    const system = 0;
    const security = INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core;
    const base = INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE * security;
    const sealed =
      base * SHIP_CONFIG.QUIRKS.sticky_seal.effects.hiddenCargoDiscovery;
    // A roll an ordinary ship loses but a sealed ship wins
    const day = findDayForRng(system, (r) => r >= sealed && r < base);

    game.state.player.currentSystem = system;
    game.state.player.daysElapsed = day;
    game.state.ship.cargo = [];
    game.state.ship.hiddenCargo = [
      { good: 'electronics', qty: 1, buyPrice: 10 },
    ];
    game.state.ship.quirks = ['sticky_seal'];

    const outcome = game.resolveInspection('cooperate', game.state);
    expect(outcome.costs.hiddenCargoConfiscated).toBeUndefined();
  });

  it('the inspection panel shows the lowered discovery chance', () => {
    const seal = SHIP_CONFIG.QUIRKS.sticky_seal.effects.hiddenCargoDiscovery;
    const { hiddenCargoDiscoveryChance } = calculateInspectionAnalysis(
      {},
      [],
      [],
      0,
      'safe',
      seal
    );
    expect(hiddenCargoDiscoveryChance).toBeCloseTo(
      INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE *
        INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core *
        seal
    );
  });

  it('makes Dump Cargo cost more fuel, and the odds show it', () => {
    const game = createTestGame();
    game.state.ship.quirks = ['sticky_seal'];
    const expected =
      COMBAT_CONFIG.DUMP_CARGO.FUEL_COST +
      SHIP_CONFIG.QUIRKS.sticky_seal.effects.dumpCargoFuel;

    expect(game.combatManager.resolveDumpCargo().costs.fuel).toBe(expected);
    expect(game.getCombatOdds({}).dumpCargo.fuelCost).toBe(expected);
  });
});
