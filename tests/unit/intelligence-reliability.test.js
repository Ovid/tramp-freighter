'use strict';

import { describe, it, expect } from 'vitest';
import { InformationBroker } from '../../src/game/game-information-broker.js';
import { TradingSystem } from '../../src/game/game-trading.js';

/**
 * The broker lowers some of the prices it sells, which shows the player a
 * false buying opportunity.
 */
describe('Intelligence Reliability', () => {
  const starData = [
    { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
    { id: 1, name: 'Alpha Centauri', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
  ];

  it('should sometimes provide manipulated prices different from actual prices', () => {
    // Each day is a different seed
    const purchasedPrices = [];
    const actualPrices = [];

    for (let day = 0; day < 100; day++) {
      const testGameState = {
        player: {
          credits: 1000,
          currentSystem: 0,
          daysElapsed: day,
        },
        world: {
          priceKnowledge: {},
          activeEvents: [],
        },
      };

      const purchasedData = InformationBroker.buildIntelligencePriceEntry(
        testGameState,
        1,
        starData
      );

      const system = starData[1];
      const actualData = {};
      for (const goodType of Object.keys(purchasedData.prices)) {
        actualData[goodType] = TradingSystem.calculatePrice(
          goodType,
          system,
          day,
          []
        );
      }

      purchasedPrices.push(purchasedData.prices);
      actualPrices.push(actualData);
    }

    let manipulatedCount = 0;
    for (let i = 0; i < purchasedPrices.length; i++) {
      for (const goodType of Object.keys(purchasedPrices[i])) {
        if (purchasedPrices[i][goodType] !== actualPrices[i][goodType]) {
          manipulatedCount++;
        }
      }
    }

    const totalPrices =
      purchasedPrices.length * Object.keys(purchasedPrices[0]).length;
    const manipulationRate = manipulatedCount / totalPrices;
    const expectedRate = 0.1; // INTELLIGENCE_CONFIG.RELIABILITY.MANIPULATION_CHANCE
    const varianceTolerance = 0.5; // Wide, as the sample is small

    expect(manipulationRate).toBeGreaterThan(
      expectedRate * (1 - varianceTolerance)
    );
    expect(manipulationRate).toBeLessThan(
      expectedRate * (1 + varianceTolerance)
    );
  });

  it('should manipulate prices to be lower than actual (false buying opportunity)', () => {
    let foundManipulation = false;
    const manipulationRatios = [];

    for (let day = 0; day < 100; day++) {
      const testGameState = {
        player: {
          credits: 1000,
          currentSystem: 0,
          daysElapsed: day,
        },
        world: {
          priceKnowledge: {},
          activeEvents: [],
        },
      };

      const purchasedData = InformationBroker.buildIntelligencePriceEntry(
        testGameState,
        1,
        starData
      );

      const system = starData[1];
      for (const goodType of Object.keys(purchasedData.prices)) {
        const actualPrice = TradingSystem.calculatePrice(
          goodType,
          system,
          day,
          []
        );
        const purchasedPrice = purchasedData.prices[goodType];

        if (purchasedPrice < actualPrice) {
          foundManipulation = true;
          const ratio = purchasedPrice / actualPrice;
          manipulationRatios.push(ratio);

          expect(ratio).toBeLessThan(0.95);
        }
      }
    }

    expect(foundManipulation).toBe(true);

    // Rounding shifts the ratio of a cheap good, so the range is loose
    const avgRatio =
      manipulationRatios.reduce((a, b) => a + b, 0) / manipulationRatios.length;
    const expectedMidpoint = 0.775; // Middle of the manipulation multipliers' range
    const rangeVariance = 0.15;
    expect(avgRatio).toBeGreaterThan(expectedMidpoint - rangeVariance);
    expect(avgRatio).toBeLessThan(expectedMidpoint + rangeVariance);
  });

  it('should be deterministic for same system and day', () => {
    const gameState1 = {
      player: { credits: 1000, currentSystem: 0, daysElapsed: 42 },
      world: { priceKnowledge: {}, activeEvents: [] },
    };

    const gameState2 = {
      player: { credits: 1000, currentSystem: 0, daysElapsed: 42 },
      world: { priceKnowledge: {}, activeEvents: [] },
    };

    const prices1 = InformationBroker.buildIntelligencePriceEntry(
      gameState1,
      1,
      starData
    ).prices;
    const prices2 = InformationBroker.buildIntelligencePriceEntry(
      gameState2,
      1,
      starData
    ).prices;

    for (const goodType of Object.keys(prices1)) {
      expect(prices1[goodType]).toBe(prices2[goodType]);
    }
  });

  // The true prices differ by day and system too, so compare which goods are
  // off, not the prices
  describe('which goods are falsified', () => {
    const systems = [
      ...starData,
      { id: 2, name: 'Barnard', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
    ];
    const DAYS = Array.from({ length: 30 }, (_, day) => day);

    const falsified = (systemId, day) => {
      const { prices } = InformationBroker.buildIntelligencePriceEntry(
        {
          player: { credits: 1000, currentSystem: 0, daysElapsed: day },
          world: { priceKnowledge: {}, activeEvents: [] },
        },
        systemId,
        systems
      );
      const truth = TradingSystem.calculateSystemPrices(
        systems[systemId],
        day,
        [],
        {}
      );
      return Object.keys(prices)
        .filter((good) => prices[good] !== truth[good])
        .join();
    };

    it('changes from day to day', () => {
      const byDay = DAYS.map((day) => falsified(1, day));

      expect(new Set(byDay).size).toBeGreaterThan(2);
    });

    it('differs between systems on the same day', () => {
      const differing = DAYS.filter(
        (day) => falsified(1, day) !== falsified(2, day)
      );

      expect(differing.length).toBeGreaterThan(5);
    });
  });

  it('should not manipulate all prices for a system', () => {
    let foundAccuratePrices = false;

    for (let day = 0; day < 100; day++) {
      const testGameState = {
        player: { credits: 1000, currentSystem: 0, daysElapsed: day },
        world: { priceKnowledge: {}, activeEvents: [] },
      };

      const purchasedData = InformationBroker.buildIntelligencePriceEntry(
        testGameState,
        1,
        starData
      );

      const system = starData[1];
      let accurateCount = 0;

      for (const goodType of Object.keys(purchasedData.prices)) {
        const actualPrice = TradingSystem.calculatePrice(
          goodType,
          system,
          day,
          []
        );
        if (purchasedData.prices[goodType] === actualPrice) {
          accurateCount++;
        }
      }

      if (accurateCount > 0) {
        foundAccuratePrices = true;
        break;
      }
    }

    expect(foundAccuratePrices).toBe(true);
  });
});
