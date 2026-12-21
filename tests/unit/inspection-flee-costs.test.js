import { beforeEach, describe, expect, it } from 'vitest';
import { COMBAT_CONFIG, INSPECTION_CONFIG } from '@game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const ESCAPES = 0;
const CAUGHT = 0.999999;
const MISSED = 0.999999;
const FOUND = 0;
const { FLEE, COOPERATE, REPUTATION_PENALTIES } = INSPECTION_CONFIG;

describe('Inspection flee outcome', () => {
  let game;

  beforeEach(() => {
    game = createRealGame({ seed: 'inspection-flee' });
    Object.assign(game.state.ship, {
      quirks: [],
      upgrades: [],
      engine: 100,
      cargo: [{ good: 'electronics', qty: 1, buyPrice: 1 }],
      hiddenCargo: [],
    });
    game.state.player.currentSystem = SOL;
  });

  const flee = (roll, inspectionRoll = MISSED) =>
    game.inspectionManager.resolveInspectionFlee(roll, inspectionRoll);

  it('an escape costs the burn and standing, and no inspection follows', () => {
    const outcome = flee(ESCAPES);

    expect(outcome.success).toBe(true);
    expect(outcome.costs).toEqual({
      fuel: FLEE.FUEL_COST,
      hull: FLEE.HULL_COST,
    });
    expect(outcome.rewards.factionRep).toEqual({
      authorities: FLEE.AUTHORITY_REP_PENALTY,
    });
  });

  it('a failed escape costs the burn, a fine and the inspection', () => {
    const outcome = flee(CAUGHT);

    expect(outcome.success).toBe(false);
    expect(outcome.costs).toEqual({
      fuel: FLEE.FUEL_COST,
      hull: FLEE.HULL_COST,
      credits: FLEE.FAILURE_FINE + COOPERATE.RESTRICTED_FINE,
      isFine: true,
      restrictedGoodsConfiscated: true,
    });
    expect(outcome.rewards.factionRep).toEqual({
      authorities:
        FLEE.AUTHORITY_REP_PENALTY + REPUTATION_PENALTIES.RESTRICTED_GOODS,
    });
  });

  it('a failed escape can have hidden cargo found, on its own roll', () => {
    game.state.ship.hiddenCargo = [{ good: 'grain', qty: 1, buyPrice: 1 }];

    expect(flee(CAUGHT, MISSED).costs.hiddenCargoConfiscated).toBeUndefined();
    expect(flee(CAUGHT, FOUND).costs.hiddenCargoConfiscated).toBe(true);
  });

  it.each([
    ['a sound ship', {}, 0],
    [
      'a poor engine',
      { engine: COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD - 1 },
      COMBAT_CONFIG.ENGINE_PENALTY_VALUE,
    ],
    ['a hot thruster', { quirks: ['hot_thruster'] }, 0.1],
    ['an expanded hold', { upgrades: ['expanded_hold'] }, -0.1],
  ])('%s moves the chance as it does against pirates', (_, ship, change) => {
    const pirateOdds = () =>
      game.combatManager.calculateEvasiveOdds(
        { threatLevel: 'moderate' },
        game.state
      ).finalChance;
    const soundPirateOdds = pirateOdds();
    Object.assign(game.state.ship, ship);

    const chance = game.getInspectionFleeChance();

    expect(chance).toBeCloseTo(FLEE.BASE_CHANCE + change);
    expect(chance - FLEE.BASE_CHANCE).toBeCloseTo(
      pirateOdds() - soundPirateOdds
    );
    expect(flee(chance - 0.001).success).toBe(true);
    expect(flee(chance + 0.001).success).toBe(false);
  });
});
