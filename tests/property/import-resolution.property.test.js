/**
 * Feature: react-migration, Property 35: Import resolution correctness
 * Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.5
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

import { SOL_SYSTEM_ID } from '../../src/game/constants/game.js';
import {
  COMMODITY_TYPES,
  BASE_PRICES,
  ECONOMY_CONFIG,
} from '../../src/game/constants/economy.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { NAVIGATION_CONFIG } from '../../src/game/constants/navigation.js';
import { calculateDistanceFromSol } from '../../src/game/utils/navigation-formulas.js';

import { GameCoordinator } from '@game/state/game-coordinator.js';
import { sanitizeShipName } from '../../src/game/utils/string-utils.js';
import {
  saveGame,
  loadGame,
  hasSavedGame,
} from '../../src/game/state/save-load.js';
import { isVersionCompatible } from '../../src/game/state/save-migrations.js';
import { validateStateStructure } from '../../src/game/state/save-structure.js';

import { TradingSystem } from '../../src/game/game-trading.js';
import { NavigationSystem } from '../../src/game/game-navigation.js';
import { EconomicEventsSystem } from '../../src/game/game-events.js';
import { InformationBroker } from '../../src/game/game-information-broker.js';

import { initScene } from '../../src/game/engine/scene.js';
import { AnimationTimingCalculator } from '../../src/game/engine/game-animation.js';

import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';

import { SeededRandom } from '../../src/game/utils/seeded-random.js';
import { capitalizeFirst } from '../../src/game/utils/string-utils.js';

describe('Property 35: Import resolution correctness', () => {
  it('should resolve game constants from src/game/constants/', () => {
    expect(SOL_SYSTEM_ID).toBe(0);
    expect(Array.isArray(COMMODITY_TYPES)).toBe(true);
    expect(COMMODITY_TYPES.length).toBeGreaterThan(0);
    expect(typeof BASE_PRICES).toBe('object');
    expect(typeof SHIP_CONFIG).toBe('object');
    expect(typeof ECONOMY_CONFIG).toBe('object');
    expect(typeof NAVIGATION_CONFIG).toBe('object');
    expect(typeof calculateDistanceFromSol).toBe('function');
  });

  it('should resolve state management from src/game/state/', () => {
    expect(typeof GameCoordinator).toBe('function');
    expect(typeof sanitizeShipName).toBe('function');
    expect(typeof saveGame).toBe('function');
    expect(typeof loadGame).toBe('function');
    expect(typeof hasSavedGame).toBe('function');
    expect(typeof isVersionCompatible).toBe('function');
    expect(typeof validateStateStructure).toBe('function');
  });

  it('should resolve trading logic from src/game/game-trading.js', () => {
    expect(typeof TradingSystem).toBe('function');
    expect(typeof TradingSystem.calculatePrice).toBe('function');
  });

  it('should resolve navigation logic from src/game/game-navigation.js', () => {
    expect(typeof NavigationSystem).toBe('function');
    expect(typeof NavigationSystem.prototype.calculateDistanceBetween).toBe(
      'function'
    );
    expect(typeof NavigationSystem.prototype.calculateFuelCost).toBe(
      'function'
    );
  });

  it('should resolve events system from src/game/game-events.js', () => {
    expect(typeof EconomicEventsSystem).toBe('function');
  });

  it('should resolve information broker from src/game/game-information-broker.js', () => {
    expect(typeof InformationBroker).toBe('function');
  });

  it('should resolve engine modules from src/game/engine/', () => {
    expect(typeof initScene).toBe('function');
    expect(typeof AnimationTimingCalculator).toBe('function');
  });

  it('should resolve data modules from src/game/data/', () => {
    expect(Array.isArray(STAR_DATA)).toBe(true);
    expect(STAR_DATA.length).toBeGreaterThan(0);
    expect(Array.isArray(WORMHOLE_DATA)).toBe(true);
    expect(WORMHOLE_DATA.length).toBeGreaterThan(0);
  });

  it('should resolve utility modules from src/game/utils/', () => {
    expect(typeof SeededRandom).toBe('function');
    expect(typeof capitalizeFirst).toBe('function');
  });

  it('should correctly calculate distances using imported function', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.float({ min: -300, max: 300, noNaN: true }),
          y: fc.float({ min: -300, max: 300, noNaN: true }),
          z: fc.float({ min: -300, max: 300, noNaN: true }),
        }),
        (system) => {
          const distance = calculateDistanceFromSol(system);

          expect(distance).toBeGreaterThanOrEqual(0);

          expect(distance).toBeLessThan(50);

          const r = Math.hypot(system.x, system.y, system.z);
          const expectedDistance = r * NAVIGATION_CONFIG.LY_PER_UNIT;
          expect(distance).toBeCloseTo(expectedDistance, 5);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should access commodity prices from new location', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'grain',
          'ore',
          'tritium',
          'parts',
          'medicine',
          'electronics'
        ),
        (commodity) => {
          expect(COMMODITY_TYPES).toContain(commodity);

          expect(BASE_PRICES[commodity]).toBeGreaterThan(0);
          expect(typeof BASE_PRICES[commodity]).toBe('number');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should create GameCoordinator with imports from new locations', () => {
    const manager = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(manager).toBeDefined();
    expect(typeof manager.initNewGame).toBe('function');
    expect(typeof manager.getState).toBe('function');
  });

  it('should calculate prices using TradingSystem from new location', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'grain',
          'ore',
          'tritium',
          'parts',
          'medicine',
          'electronics'
        ),
        fc.record({
          id: fc.integer({ min: 0, max: 116 }),
          x: fc.float({ min: -300, max: 300, noNaN: true }),
          y: fc.float({ min: -300, max: 300, noNaN: true }),
          z: fc.float({ min: -300, max: 300, noNaN: true }),
        }),
        fc.integer({ min: 0, max: 1000 }),
        (goodType, system, currentDay) => {
          const price = TradingSystem.calculatePrice(
            goodType,
            system,
            currentDay,
            [], // No events
            {} // No market conditions
          );

          expect(price).toBeGreaterThan(0);
          expect(typeof price).toBe('number');
          expect(Number.isInteger(price)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should calculate distances using NavigationSystem from new location', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.float({ min: -300, max: 300, noNaN: true }),
          y: fc.float({ min: -300, max: 300, noNaN: true }),
          z: fc.float({ min: -300, max: 300, noNaN: true }),
        }),
        fc.record({
          x: fc.float({ min: -300, max: 300, noNaN: true }),
          y: fc.float({ min: -300, max: 300, noNaN: true }),
          z: fc.float({ min: -300, max: 300, noNaN: true }),
        }),
        (system1, system2) => {
          const navSystem = new NavigationSystem(STAR_DATA, WORMHOLE_DATA);
          const distance = navSystem.calculateDistanceBetween(system1, system2);

          expect(distance).toBeGreaterThanOrEqual(0);

          if (
            system1.x === system2.x &&
            system1.y === system2.y &&
            system1.z === system2.z
          ) {
            expect(distance).toBeCloseTo(0, 5);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate random numbers using SeededRandom from new location', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1000000 }), (seed) => {
        const rng = new SeededRandom(seed);
        const value = rng.next();

        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(1);

        const rng2 = new SeededRandom(seed);
        const value2 = rng2.next();
        expect(value2).toBe(value);
      }),
      { numRuns: 100 }
    );
  });

  it('should sanitize ship names using function from new location', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (shipName) => {
        const sanitized = sanitizeShipName(shipName);

        expect(typeof sanitized).toBe('string');

        expect(sanitized.length).toBeLessThanOrEqual(50);
      }),
      { numRuns: 100 }
    );
  });
});
