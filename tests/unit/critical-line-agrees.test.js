import { describe, expect, it } from 'vitest';

import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';

import { createRealGame } from '../test-utils.js';

/** A broke captain's game with the hull at `hull` and no quirks */
function brokeWithHullAt(hull) {
  const game = createRealGame();
  Object.assign(game.state.ship, {
    hull,
    engine: 80,
    lifeSupport: 90,
    quirks: [],
  });
  game.updateCredits(0);
  return game;
}

// The player sees 20.25 as 20% and 20.5 as 21%, and every rule must follow
describe.each([
  [20.25, true],
  [20.5, false],
])('a hull at %s', (hull, critical) => {
  it(`is ${critical ? '' : 'not '}forecast as critical`, () => {
    const { HULL_PER_JUMP } = SHIP_CONFIG.DEGRADATION;
    const game = brokeWithHullAt(hull + HULL_PER_JUMP);
    const [to] = game.getConnectedSystems(game.getCurrentSystem().id);
    expect(game.previewJump(to).forecast.systems.hull.critical).toBe(critical);
  });

  it(`${critical ? 'wears' : 'does not wear'} faster`, async () => {
    const { HULL_PER_JUMP, CRITICAL_WEAR_MULTIPLIER } = SHIP_CONFIG.DEGRADATION;
    const game = brokeWithHullAt(hull);
    const [to] = game.getConnectedSystems(game.getCurrentSystem().id);
    await game.executeJump(to);
    expect(game.getShip().hull).toBeCloseTo(
      hull - HULL_PER_JUMP * (critical ? CRITICAL_WEAR_MULTIPLIER : 1)
    );
  });

  it(`${critical ? 'can' : 'cannot'} be patched for free`, () => {
    const game = brokeWithHullAt(hull);
    expect(game.validateEmergencyPatch('hull').valid).toBe(critical);
  });

  it(`${critical ? 'can' : 'cannot'} be mended with parts of the others`, () => {
    const game = brokeWithHullAt(hull);
    const donations = [{ system: 'engine', amount: 5 }];
    expect(game.getCannibalizePlan('hull') !== null).toBe(critical);
    expect(game.validateCannibalize('hull', donations).valid).toBe(critical);
  });

  it(`${critical ? 'is not' : 'is'} healthy enough to be a donor`, () => {
    const game = brokeWithHullAt(hull);
    game.updateShipCondition(hull, 5, 90);
    const { donors } = game.getCannibalizePlan('engine');
    expect(donors.some(({ system }) => system === 'hull')).toBe(!critical);
    const { reason } = game.validateCannibalize('engine', [
      { system: 'hull', amount: REPAIR_CONFIG.CANNIBALIZE_DONOR_MIN },
    ]);
    expect(reason).toMatch(critical ? /critical/i : /below/i);
  });
});
