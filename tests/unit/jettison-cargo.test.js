import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRealGame } from '../test-utils.js';

describe('jettisonCargo', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'jettison' });
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 10, buySystem: 0 },
      { good: 'ore', qty: 3, buyPrice: 20, buySystem: 0, missionId: 'm1' },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('removes units from a trade stack with no refund', () => {
    const credits = game.getPlayer().credits;

    const result = game.jettisonCargo({ stackIndex: 0, qty: 2 });

    expect(result.success).toBe(true);
    expect(game.getShip().cargo[0].qty).toBe(3);
    expect(game.getPlayer().credits).toBe(credits);
  });

  it('refuses mission cargo', () => {
    expect(game.jettisonCargo({ stackIndex: 1, qty: 1 })).toEqual({
      success: false,
      reason: 'Abandon the mission instead',
      reasonKey: 'game.ship.cargo.abandonMission',
      reasonParams: {},
    });
  });

  it.each([
    [
      { stackIndex: 9, qty: 1 },
      'Invalid cargo stack',
      'game.trade.invalidStack',
    ],
    [
      { stackIndex: 0, qty: 0 },
      'Quantity must be a positive whole number',
      'game.trade.invalidQuantity',
    ],
    [
      { stackIndex: 0, qty: 6 },
      'Not enough quantity in stack',
      'game.trade.notEnoughInStack',
    ],
  ])('refuses %o', (args, reason, reasonKey) => {
    expect(game.jettisonCargo(args)).toEqual({
      success: false,
      reason,
      reasonKey,
      reasonParams: {},
    });
    expect(game.getShip().cargo[0].qty).toBe(5);
  });

  it('removes the whole stack when every unit goes', () => {
    game.jettisonCargo({ stackIndex: 0, qty: 5 });
    expect(game.getShip().cargo.map((s) => s.good)).toEqual(['ore']);
  });

  it('jettisons hidden cargo', () => {
    game.updateHiddenCargo([{ good: 'medicine', qty: 2, buyPrice: 5 }]);

    expect(
      game.jettisonCargo({ stackIndex: 0, qty: 2, hidden: true }).success
    ).toBe(true);
    expect(game.getHiddenCargo()).toEqual([]);
  });
});
