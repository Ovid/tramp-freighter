import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { FAILURE_CONFIG } from '../../src/game/constants/danger.js';
import {
  SeededRandom,
  buildEncounterSeed,
} from '../../src/game/utils/seeded-random.js';
import { createRealGame } from '../test-utils.js';

/** Returns the seeded roll checkMechanicalFailure will use. */
function computeCheckMechanicalRng(daysElapsed, currentSystem) {
  const seed = buildEncounterSeed(
    daysElapsed,
    currentSystem,
    'check_mechanical'
  );
  return new SeededRandom(seed).next();
}

/**
 * Feature: danger-system, Property 9: Mechanical Failure Thresholds
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5
 */
describe('Property 9: Mechanical Failure Thresholds', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    vi.stubGlobal('console', {
      log: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    });

    game = createRealGame();
    // A rolled Lucky Ship would mark some failures luckyNegated
    game.state.ship.quirks = [];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should check hull breach failure only when hull condition is below threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 500 }), // varies the seeded roll
        (hullCondition, daysElapsed) => {
          const gameState = game.state;
          gameState.ship.hull = hullCondition;
          gameState.player.daysElapsed = daysElapsed;

          const seededRng = computeCheckMechanicalRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          const failure =
            game.mechanicalFailureManager.checkMechanicalFailure(gameState);

          if (hullCondition < FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD) {
            if (seededRng < FAILURE_CONFIG.HULL_BREACH.CHANCE) {
              expect(failure).toEqual({
                type: 'hull_breach',
                severity: hullCondition,
              });
            } else {
              expect(failure === null || failure.type !== 'hull_breach').toBe(
                true
              );
            }
          } else {
            expect(failure === null || failure.type !== 'hull_breach').toBe(
              true
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should check engine failure only when engine condition is below threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (engineCondition, daysElapsed) => {
          const gameState = game.state;
          gameState.ship.engine = engineCondition;
          gameState.ship.hull = 100; // so no hull breach interferes
          gameState.player.daysElapsed = daysElapsed;

          const seededRng = computeCheckMechanicalRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          const failure =
            game.mechanicalFailureManager.checkMechanicalFailure(gameState);

          if (
            engineCondition < FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD
          ) {
            if (seededRng < FAILURE_CONFIG.ENGINE_FAILURE.CHANCE) {
              expect(failure).toEqual({
                type: 'engine_failure',
                severity: engineCondition,
              });
            } else {
              expect(
                failure === null || failure.type !== 'engine_failure'
              ).toBe(true);
            }
          } else {
            expect(failure === null || failure.type !== 'engine_failure').toBe(
              true
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should check life support failure only when life support condition is below threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (lifeSupportCondition, daysElapsed) => {
          const gameState = game.state;
          gameState.ship.lifeSupport = lifeSupportCondition;
          gameState.ship.hull = 100; // so no hull breach interferes
          gameState.ship.engine = 100; // so no engine failure interferes
          gameState.player.daysElapsed = daysElapsed;

          const seededRng = computeCheckMechanicalRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          const failure =
            game.mechanicalFailureManager.checkMechanicalFailure(gameState);

          if (
            lifeSupportCondition <
            FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD
          ) {
            if (seededRng < FAILURE_CONFIG.LIFE_SUPPORT.CHANCE) {
              expect(failure).toEqual({
                type: 'life_support',
                severity: lifeSupportCondition,
              });
            } else {
              expect(failure).toBe(null);
            }
          } else {
            expect(failure === null || failure.type !== 'life_support').toBe(
              true
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should give each failing system its own chance, whatever else is failing', () => {
    const { HULL_BREACH, ENGINE_FAILURE, LIFE_SUPPORT } = FAILURE_CONFIG;
    // In the order they are checked: one breakdown a jump, so a system fails
    // only on a jump that no system before it failed on
    const systems = [
      ['hull', 'hull_breach', HULL_BREACH],
      ['engine', 'engine_failure', ENGINE_FAILURE],
      ['lifeSupport', 'life_support', LIFE_SUPPORT],
    ];
    const DAYS = 20000;
    fc.assert(
      fc.property(
        fc.subarray(systems, { minLength: 1 }),
        fc.integer({ min: 0, max: 1e6 }),
        (failing, seed) => {
          const { ship, player, meta } = game.state;
          meta.seed = String(seed);
          Object.assign(ship, { hull: 100, engine: 100, lifeSupport: 100 });
          for (const [system, , { CONDITION_THRESHOLD }] of failing) {
            ship[system] = CONDITION_THRESHOLD - 1;
          }
          const counts = {};
          for (let day = 0; day < DAYS; day++) {
            player.daysElapsed = day;
            const type =
              game.mechanicalFailureManager.checkMechanicalFailure()?.type;
            counts[type] = (counts[type] ?? 0) + 1;
          }
          let reached = 1;
          for (const [, type, { CHANCE }] of failing) {
            const share = (counts[type] ?? 0) / DAYS / (reached * CHANCE);
            expect(share).toBeGreaterThan(0.8);
            expect(share).toBeLessThan(1.2);
            reached *= 1 - CHANCE;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should return null when all systems are above failure thresholds', () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD,
          max: 100,
        }),
        fc.integer({
          min: FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD,
          max: 100,
        }),
        fc.integer({
          min: FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD,
          max: 100,
        }),
        (hullCondition, engineCondition, lifeSupportCondition) => {
          const gameState = game.state;
          gameState.ship.hull = hullCondition;
          gameState.ship.engine = engineCondition;
          gameState.ship.lifeSupport = lifeSupportCondition;

          const failure =
            game.mechanicalFailureManager.checkMechanicalFailure(gameState);

          expect(failure).toBe(null);
        }
      ),
      { numRuns: 100 }
    );
  });
});
