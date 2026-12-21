import { describe, it, expect } from 'vitest';
import { REPAIR_CONFIG } from '../../src/game/constants/ship.js';
import { createTestGame } from '../test-utils.js';

function shipAt(hull, engine, lifeSupport) {
  const game = createTestGame();
  Object.assign(game.state.ship, { hull, engine, lifeSupport });
  return game;
}

describe('getCannibalizePlan', () => {
  it('needs the gap to the patch target times the waste multiplier', () => {
    // Hull at 5% needs 16% to reach 21%; at 1.5x that is 24
    expect(shipAt(5, 80, 90).getCannibalizePlan('hull').required).toBe(24);
  });

  it('rounds a fractional requirement up', () => {
    // 21 - 5.3 = 15.7; at 1.5x that is 23.55
    expect(shipAt(5.3, 80, 90).getCannibalizePlan('hull').required).toBe(24);
  });

  it('lets each healthy donor give down to the donor floor, rounded down', () => {
    // 79.5 - 21 = 58.5; donating 59 would take the engine below the floor
    expect(shipAt(5, 79.5, 90).getCannibalizePlan('hull').donors).toEqual([
      { system: 'engine', max: 58 },
      { system: 'lifeSupport', max: 69 },
    ]);
  });

  it('leaves critical systems out of the donors', () => {
    const plan = shipAt(
      5,
      REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD,
      90
    ).getCannibalizePlan('hull');
    expect(plan.donors.map((d) => d.system)).toEqual(['lifeSupport']);
  });

  it('has no plan for a system above the critical threshold', () => {
    expect(
      shipAt(
        REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD + 1,
        80,
        90
      ).getCannibalizePlan('hull')
    ).toBeNull();
  });

  it('has no plan when the donors together cannot cover the requirement', () => {
    // Required 24, but each donor can give only 1
    expect(shipAt(5, 22, 22).getCannibalizePlan('hull')).toBeNull();
  });
});
