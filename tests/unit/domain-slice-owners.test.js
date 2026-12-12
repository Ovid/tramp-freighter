import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// Each slice is written by the manager whose domain it is.
describe('domain slice owners', () => {
  it('the debt manager writes the debt amount', () => {
    const game = createRealGame();

    game.debtManager.updateDebt(1234);

    expect(game.state.player.debt).toBe(1234);
  });

  it('the ship manager writes fuel and cargo', () => {
    const game = createRealGame();
    const stack = { good: 'grain', qty: 2, buyPrice: 10 };

    game.shipManager.updateFuel(40);
    game.shipManager.updateCargo([stack]);

    expect(game.state.ship.fuel).toBe(40);
    expect(game.state.ship.cargo).toEqual([stack]);
    expect(game.shipManager.getCargoUsed()).toBe(2);
  });

  it('the time manager advances the day', () => {
    const game = createRealGame();
    const day = game.state.player.daysElapsed + 1;

    game.timeManager.updateTime(day);

    expect(game.state.player.daysElapsed).toBe(day);
  });
});
