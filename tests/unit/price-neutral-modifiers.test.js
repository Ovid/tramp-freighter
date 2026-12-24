import { describe, it, expect } from 'vitest';
import { TradingSystem } from '../../src/game/game-trading.js';
import { BASE_PRICES } from '../../src/game/constants/economy.js';
import { NAVIGATION_CONFIG } from '../../src/game/constants/navigation.js';

describe('Price calculation with neutral modifiers', () => {
  it('should equal base price when all modifiers are 1.0', () => {
    // The distance in light years where the tech level is at its midpoint, which
    // makes the tech modifier 1.0
    const distanceInMapUnits = 11.67 / NAVIGATION_CONFIG.LY_PER_UNIT;
    const system = {
      id: 0,
      x: distanceInMapUnits,
      y: 0,
      z: 0,
      type: 'G',
      st: 1,
    };

    // On day 0 the temporal modifier for system 0 is 1.0
    const currentDay = 0;

    const marketConditions = {};

    const activeEvents = [];

    const commodities = [
      'grain',
      'ore',
      'tritium',
      'parts',
      'medicine',
      'electronics',
    ];

    commodities.forEach((goodType) => {
      const price = TradingSystem.calculatePrice(
        goodType,
        system,
        currentDay,
        activeEvents,
        marketConditions
      );

      const basePrice = BASE_PRICES[goodType];
      // Sol's region prices some goods cheap or dear on top of the base
      const expectedPrice = Math.round(
        basePrice * TradingSystem.getRegionModifier(goodType, system)
      );

      expect(price).toBe(expectedPrice);
    });
  });

  it('should equal base price for grain at neutral conditions', () => {
    const distanceInMapUnits = 11.67 / NAVIGATION_CONFIG.LY_PER_UNIT;
    const system = {
      id: 0,
      x: distanceInMapUnits,
      y: 0,
      z: 0,
      type: 'G',
      st: 1,
    };

    const price = TradingSystem.calculatePrice(
      'grain',
      system,
      0, // the temporal modifier is 1.0 on this day
      [],
      {}
    );

    expect(price).toBe(
      Math.round(
        BASE_PRICES.grain * TradingSystem.getRegionModifier('grain', system)
      )
    );
  });

  it('should equal base price for electronics at neutral conditions', () => {
    const distanceInMapUnits = 11.67 / NAVIGATION_CONFIG.LY_PER_UNIT;
    const system = {
      id: 0,
      x: distanceInMapUnits,
      y: 0,
      z: 0,
      type: 'G',
      st: 1,
    };

    const price = TradingSystem.calculatePrice(
      'electronics',
      system,
      0, // the temporal modifier is 1.0 on this day
      [],
      {}
    );

    expect(price).toBe(Math.round(BASE_PRICES.electronics));
  });
});
