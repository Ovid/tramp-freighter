import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { FAILURE_CONFIG } from '../../src/game/constants/danger.js';
import {
  SeededRandom,
  buildEncounterSeed,
} from '../../src/game/utils/seeded-random.js';
import { createRealGame } from '../test-utils.js';

/** Returns the seeded roll resolveMechanicalFailure will use. */
function computeResolveMechanicalRng(daysElapsed, currentSystem) {
  const seed = buildEncounterSeed(
    daysElapsed,
    currentSystem,
    'resolve_mechanical'
  );
  return new SeededRandom(seed).next();
}

/**
 * Feature: danger-system, Property 10: Engine Failure Repair Options
 * Validates: Requirements 6.7, 6.8, 6.9
 */
describe('Property 10: Engine Failure Repair Options', () => {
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
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should resolve emergency restart with correct success rate and engine cost', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 10000 }),
        fc.integer({ min: 0, max: 500 }), // varies the seeded roll
        (initialEngine, initialCredits, daysElapsed) => {
          const gameState = game.state;
          gameState.ship.engine = initialEngine;
          gameState.player.credits = initialCredits;
          gameState.player.daysElapsed = daysElapsed;

          const seededRng = computeResolveMechanicalRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          const failure = { type: 'engine_failure', severity: initialEngine };

          const result = game.mechanicalFailureManager.resolveMechanicalFailure(
            failure.type,
            'emergency_restart',
            gameState
          );

          if (
            seededRng < FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE
          ) {
            expect(result.success).toBe(true);
            expect(result.costs.engine).toBe(
              FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST
            );
            expect(result.costs.credits).toBeUndefined();
            expect(result.costs.days).toBeUndefined();
          } else {
            expect(result.success).toBe(false);
            expect(result.costs.engine).toBe(
              FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should resolve call for help with guaranteed success and correct costs', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 10000, max: 100000 }), // always enough to pay for help
        (initialEngine, initialCredits) => {
          const gameState = game.state;
          gameState.ship.engine = initialEngine;
          gameState.player.credits = initialCredits;

          const failure = { type: 'engine_failure', severity: initialEngine };

          const result = game.mechanicalFailureManager.resolveMechanicalFailure(
            failure.type,
            'call_for_help',
            gameState
          );

          expect(result.success).toBe(true);
          expect(result.costs.credits).toBe(
            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST
          );
          expect(result.costs.days).toBe(
            FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY
          );
          expect(result.costs.engine).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should resolve jury-rig with correct success rate and engine cost', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 10000 }),
        fc.integer({ min: 0, max: 500 }),
        (initialEngine, initialCredits, daysElapsed) => {
          const gameState = game.state;
          gameState.ship.engine = initialEngine;
          gameState.player.credits = initialCredits;
          gameState.player.daysElapsed = daysElapsed;

          const seededRng = computeResolveMechanicalRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          const failure = { type: 'engine_failure', severity: initialEngine };

          const result = game.mechanicalFailureManager.resolveMechanicalFailure(
            failure.type,
            'jury_rig',
            gameState
          );

          if (seededRng < FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE) {
            expect(result.success).toBe(true);
            expect(result.costs.engine).toBe(
              FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST
            );
            expect(result.costs.credits).toBeUndefined();
            expect(result.costs.days).toBe(
              FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.DAYS_COST
            );
          } else {
            expect(result.success).toBe(false);
            expect(result.costs.engine).toBe(
              FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle hull breach with immediate consequences', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        (initialHull, cargoCount) => {
          const gameState = game.state;
          gameState.ship.hull = initialHull;
          gameState.ship.cargo = Array(cargoCount).fill({
            type: 'electronics',
            quantity: 1,
          });

          const failure = { type: 'hull_breach', severity: initialHull };

          const result = game.mechanicalFailureManager.resolveMechanicalFailure(
            failure.type,
            null, // Hull breach has no repair choices
            gameState
          );

          expect(result.success).toBe(false);
          expect(result.costs.hull).toBe(
            FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE
          );
          expect(result.costs.cargoLoss).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle life support emergency with immediate consequences', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }), // percent
        (initialLifeSupport) => {
          const gameState = game.state;
          gameState.ship.lifeSupport = initialLifeSupport;

          const failure = {
            type: 'life_support',
            severity: initialLifeSupport,
          };

          const result = game.mechanicalFailureManager.resolveMechanicalFailure(
            failure.type,
            null, // Life support emergency has no repair choices
            gameState
          );

          expect(result.success).toBe(false);
          expect(result.costs.lifeSupport).toBe(
            FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should throw error for unknown failure types', () => {
    fc.assert(
      fc.property(
        fc
          .string()
          .filter(
            (s) =>
              !['hull_breach', 'engine_failure', 'life_support'].includes(s)
          ),
        (unknownFailureType) => {
          const gameState = game.state;

          expect(() => {
            game.mechanicalFailureManager.resolveMechanicalFailure(
              unknownFailureType,
              'emergency_restart',
              gameState
            );
          }).toThrow(/Unknown failure type/);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should refuse unknown repair choices', () => {
    fc.assert(
      fc.property(
        fc
          .string()
          .filter(
            (s) =>
              ![
                'emergency_restart',
                'call_for_help',
                'jury_rig',
                'lucky',
              ].includes(s)
          ),
        (unknownChoice) => {
          expect(
            game.mechanicalFailureManager.resolveMechanicalFailure(
              'engine_failure',
              unknownChoice
            )
          ).toMatchObject({ refused: true });
        }
      ),
      { numRuns: 100 }
    );
  });
});
