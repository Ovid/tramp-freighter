import { describe, it, expect, beforeEach } from 'vitest';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { TradingSystem } from '../../src/game/game-trading.js';
import { createRealGame } from '../test-utils.js';

/**
 * Buying raises a good's price, so without prices locked on arrival a player
 * could buy a commodity out and sell it straight back at a profit.
 */
describe('Price locking prevents intra-system arbitrage', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  it('should lock prices when arriving at a system', () => {
    const state = game.getState();

    const initialPrices = game.getCurrentSystemPrices();
    const initialGrainPrice = initialPrices.grain;

    expect(initialGrainPrice).toBeGreaterThan(0);

    expect(state.world.currentSystemPrices).toBeDefined();
    expect(state.world.currentSystemPrices.grain).toBe(initialGrainPrice);
  });

  it('should not change locked prices after buying goods', () => {
    const initialPrices = game.getCurrentSystemPrices();
    const initialGrainPrice = initialPrices.grain;

    const buyQuantity = 10;
    game.buyGood('grain', buyQuantity);

    const state = game.getState();
    const marketConditions = state.world.marketConditions;
    const currentSystemId = state.player.currentSystem;
    expect(marketConditions[currentSystemId]).toBeDefined();
    expect(marketConditions[currentSystemId].grain).toBe(-buyQuantity);

    const pricesAfterBuy = game.getCurrentSystemPrices();
    expect(pricesAfterBuy.grain).toBe(initialGrainPrice);
  });

  it('should not change locked prices after selling goods', () => {
    const state = game.getState();

    const initialPrices = game.getCurrentSystemPrices();
    const initialGrainPrice = initialPrices.grain;

    const cargoStack = state.ship.cargo.find((stack) => stack.good === 'grain');
    expect(cargoStack).toBeDefined();

    const sellQuantity = cargoStack.qty;
    game.sellGood(0, sellQuantity);

    const marketConditions = state.world.marketConditions;
    const currentSystemId = state.player.currentSystem;
    expect(marketConditions[currentSystemId]).toBeDefined();
    expect(marketConditions[currentSystemId].grain).toBe(sellQuantity);

    const pricesAfterSell = game.getCurrentSystemPrices();
    expect(pricesAfterSell.grain).toBe(initialGrainPrice);
  });

  it('should prevent buy-sell arbitrage exploit', () => {
    const state = game.getState();
    const initialCredits = state.player.credits;
    const initialDebt = state.player.debt;

    const lockedPrices = game.getCurrentSystemPrices();
    const orePrice = lockedPrices.ore; // Not grain, which the starting cargo already holds

    const buyQuantity = 10;
    game.buyGood('ore', buyQuantity);

    const creditsAfterBuy = game.getState().player.credits;
    const expectedCostAfterBuy = initialCredits - buyQuantity * orePrice;
    expect(creditsAfterBuy).toBe(expectedCostAfterBuy);

    const cargoStackIndex = state.ship.cargo.findIndex(
      (stack) => stack.good === 'ore'
    );
    expect(cargoStackIndex).toBeGreaterThanOrEqual(0);

    const result = game.sellGood(cargoStackIndex, buyQuantity);

    const creditsAfterSell = game.getState().player.credits;
    const debtAfterSell = game.getState().player.debt;
    const withheld = result.withheld || 0;

    // Cole withholds a cut of the sale, which is not a trading loss
    expect(creditsAfterSell + withheld).toBe(initialCredits);

    // Cole's cut is a pure penalty and pays down no debt
    expect(debtAfterSell).toBe(initialDebt);

    const profit = creditsAfterSell - initialCredits;
    expect(profit).toBeLessThanOrEqual(0);
  });

  it('should update locked prices when jumping to a new system', () => {
    const state = game.getState();
    const initialSystemId = state.player.currentSystem;

    const oldPrices = { ...game.getCurrentSystemPrices() };
    game.buyGood('grain', 10);

    const connectedSystems = WORMHOLE_DATA.filter(
      (wh) => wh[0] === initialSystemId || wh[1] === initialSystemId
    );
    expect(connectedSystems.length).toBeGreaterThan(0);

    const targetSystemId =
      connectedSystems[0][0] === initialSystemId
        ? connectedSystems[0][1]
        : connectedSystems[0][0];

    game.updateLocation(targetSystemId);

    expect(game.getCurrentSystemPrices()).not.toEqual(oldPrices);
    expect(game.getCurrentSystemPrices()).toEqual(
      TradingSystem.calculateSystemPrices(
        STAR_DATA.find((system) => system.id === targetSystemId),
        state.player.daysElapsed,
        state.world.activeEvents,
        state.world.marketConditions
      )
    );
  });

  it('should use locked prices for all commodities', () => {
    const lockedPrices = game.getCurrentSystemPrices();

    const commodityTypes = [
      'grain',
      'ore',
      'tritium',
      'parts',
      'medicine',
      'electronics',
    ];

    for (const commodity of commodityTypes) {
      expect(lockedPrices[commodity]).toBeDefined();
      expect(typeof lockedPrices[commodity]).toBe('number');
      expect(lockedPrices[commodity]).toBeGreaterThan(0);
    }
  });

  it('should initialize locked prices on new game', () => {
    const state = game.getState();

    expect(state.world.currentSystemPrices).toBeDefined();
    expect(typeof state.world.currentSystemPrices).toBe('object');

    const commodityTypes = [
      'grain',
      'ore',
      'tritium',
      'parts',
      'medicine',
      'electronics',
    ];

    for (const commodity of commodityTypes) {
      expect(state.world.currentSystemPrices[commodity]).toBeDefined();
      expect(typeof state.world.currentSystemPrices[commodity]).toBe('number');
    }
  });

  it('should maintain locked prices across multiple transactions', () => {
    const initialPrices = game.getCurrentSystemPrices();
    const initialGrainPrice = initialPrices.grain;
    const initialOrePrice = initialPrices.ore;

    game.buyGood('grain', 10);
    game.buyGood('ore', 20);

    const state = game.getState();
    const grainStack = state.ship.cargo.find((stack) => stack.good === 'grain');
    const oreStack = state.ship.cargo.find((stack) => stack.good === 'ore');

    game.sellGood(state.ship.cargo.indexOf(grainStack), 5);
    game.sellGood(state.ship.cargo.indexOf(oreStack), 10);

    const finalPrices = game.getCurrentSystemPrices();
    expect(finalPrices.grain).toBe(initialGrainPrice);
    expect(finalPrices.ore).toBe(initialOrePrice);
  });
});
