/**
 * Property-based tests for inspection resolution outcomes
 *
 * Feature: danger-system, Property 7: Inspection Outcomes
 * Validates: Requirements 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.11, 11.8
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { INSPECTION_CONFIG } from '../../src/game/constants/danger.js';
import {
  COMMODITY_TYPES,
  RESTRICTED_GOODS_CONFIG,
} from '../../src/game/constants/economy.js';
import {
  SeededRandom,
  buildEncounterSeed,
} from '../../src/game/utils/seeded-random.js';
import {
  hiddenCargoDiscoveryChance,
  securityMultiplier as securityLevel,
} from '@game/utils/inspection-rules.js';
import { createRealGame } from '../test-utils.js';

/**
 * Create test game state with specified overrides.
 * Also patches the actual internal game state so that the seeded RNG
 * inside the manager reads consistent daysElapsed and currentSystem.
 *
 * @param {Object} baseState - Base game state from GameCoordinator
 * @param {Object} overrides - Properties to override
 * @param {Object} [game] - Optional GameCoordinator to patch internal state
 * @returns {Object} Modified game state for testing
 */
function createTestGameState(baseState, overrides = {}, game) {
  const result = {
    ...baseState,
    ship: {
      ...baseState.ship,
      cargo: [], // Default to empty cargo
      hiddenCargo: [], // Default to empty hidden cargo
      ...overrides.ship,
    },
    player: {
      ...baseState.player,
      credits: 10000, // Default to sufficient credits
      factions: {
        authorities: 0, // Default to neutral reputation
        traders: 0,
        outlaws: 0,
        civilians: 0,
        ...overrides.player?.factions,
      },
      ...overrides.player,
    },
    ...overrides,
  };

  // Sync internal state so capabilities read consistent values
  if (game) {
    const internalState = game.state;
    if (overrides.player?.currentSystem !== undefined) {
      internalState.player.currentSystem = overrides.player.currentSystem;
    }
    if (overrides.player?.daysElapsed !== undefined) {
      internalState.player.daysElapsed = overrides.player.daysElapsed;
    }
    // Sync ship state for capability-injected managers
    if (overrides.ship?.cargo !== undefined) {
      internalState.ship.cargo = overrides.ship.cargo;
    } else {
      internalState.ship.cargo = [];
    }
    if (overrides.ship?.hiddenCargo !== undefined) {
      internalState.ship.hiddenCargo = overrides.ship.hiddenCargo;
    } else {
      internalState.ship.hiddenCargo = [];
    }
  }

  return result;
}

/**
 * Compute the seeded RNG value that the inspection manager will produce
 * for a given game state.
 *
 * @param {number} daysElapsed - Current days elapsed
 * @param {number} currentSystem - Current system ID
 * @returns {number} The seeded RNG value (0-1)
 */
function computeInspectionRng(daysElapsed, currentSystem) {
  const seed = buildEncounterSeed(daysElapsed, currentSystem, 'inspection');
  return new SeededRandom(seed).next();
}

// A rolled quirk such as Sticky Cargo Seal would change the discovery chance
function plainShipGame() {
  const game = createRealGame();
  game.state.ship.quirks = [];
  return game;
}

describe('Inspection Resolution Outcomes Properties', () => {
  it('should handle cooperate choice correctly with restricted goods', () => {
    const game = plainShipGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }), // Number of restricted goods
        (restrictedGoodsCount) => {
          const gameState = game.state;

          // Use goods that are actually restricted at system 0 (Sol, safe zone)
          // Safe zone restricts: electronics; core system restricts: parts
          const restrictedGoods = [
            ...RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.safe,
            ...RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED,
          ];

          // Create cargo with restricted goods
          const cargo = [];
          for (let i = 0; i < restrictedGoodsCount; i++) {
            cargo.push({
              good: restrictedGoods[i % restrictedGoods.length],
              qty: 1,
              buyPrice: 10,
            });
          }

          createTestGameState(
            gameState,
            {
              ship: { cargo },
            },
            game
          );

          const outcome = game.inspectionManager.resolveInspection('cooperate');

          // Should confiscate restricted goods and impose fine (Requirement 5.4),
          // which the outcome reports as a failure
          expect(outcome).toHaveProperty('success', false);
          expect(outcome.costs).toHaveProperty(
            'credits',
            INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE
          );
          expect(outcome.costs).toHaveProperty(
            'restrictedGoodsConfiscated',
            true
          );

          // Authority rep should be cooperation bonus + restricted goods penalty
          const expectedAuthorityRep =
            INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN +
            INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS;
          expect(outcome.rewards.factionRep).toHaveProperty(
            'authorities',
            expectedAuthorityRep
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle hidden cargo discovery correctly', () => {
    const game = plainShipGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }), // System ID
        fc.integer({ min: 1, max: 3 }), // Number of hidden cargo items
        (systemId, hiddenCargoCount) => {
          const gameState = game.state;
          const zone = game.getDangerZone(systemId);

          // Create hidden cargo
          const hiddenCargo = [];
          for (let i = 0; i < hiddenCargoCount; i++) {
            hiddenCargo.push({
              good: COMMODITY_TYPES[i % COMMODITY_TYPES.length],
              qty: 1,
              buyPrice: 10,
            });
          }

          createTestGameState(
            gameState,
            {
              ship: { cargo: [], hiddenCargo },
              player: { currentSystem: systemId },
            },
            game
          );

          const outcome = game.inspectionManager.resolveInspection('cooperate');

          // Compute the seeded RNG value the manager will use
          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            systemId
          );

          const discoveryChance = hiddenCargoDiscoveryChance(zone, systemId, 1);

          if (seededRng < discoveryChance) {
            // Hidden cargo should be discovered (Requirement 5.5, 11.8)
            expect(outcome.costs).toHaveProperty(
              'credits',
              INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE
            );
            expect(outcome.costs).toHaveProperty(
              'hiddenCargoConfiscated',
              true
            );
            expect(outcome.rewards.factionRep).toHaveProperty(
              'authorities',
              INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN +
                INSPECTION_CONFIG.REPUTATION_PENALTIES.HIDDEN_CARGO
            );
            expect(outcome.rewards.factionRep).toHaveProperty(
              'outlaws',
              INSPECTION_CONFIG.REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS
            );
          } else {
            // Hidden cargo should remain undiscovered
            expect(outcome.costs).not.toHaveProperty('hiddenCargoConfiscated');
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle bribery choice correctly', () => {
    const game = plainShipGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 500 }), // Vary daysElapsed to get different seeded RNG values
        (daysElapsed) => {
          const gameState = game.state;
          gameState.player.daysElapsed = daysElapsed;
          createTestGameState(gameState, {}, game);

          const outcome = game.inspectionManager.resolveInspection('bribe');

          // Compute the seeded RNG value the manager will use
          const seededRng = computeInspectionRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          // Should always cost bribery attempt amount (Requirement 5.6)
          expect(outcome.costs).toHaveProperty('credits', expect.any(Number));
          expect(outcome.costs.credits).toBeGreaterThanOrEqual(
            INSPECTION_CONFIG.BRIBE.COST
          );

          // Should apply authority reputation penalty for attempting bribe (Requirement 5.6)
          expect(outcome.rewards.factionRep).toHaveProperty(
            'authorities',
            INSPECTION_CONFIG.BRIBE.AUTHORITY_REP_PENALTY
          );

          if (seededRng < INSPECTION_CONFIG.BRIBE.BASE_CHANCE) {
            // Bribery succeeds (Requirement 5.7)
            expect(outcome).toHaveProperty('success', true);
            expect(outcome.costs.credits).toBe(INSPECTION_CONFIG.BRIBE.COST);
          } else {
            // Bribery fails (Requirement 5.8)
            expect(outcome).toHaveProperty('success', false);
            expect(outcome.costs.credits).toBe(
              INSPECTION_CONFIG.BRIBE.COST +
                INSPECTION_CONFIG.BRIBE.FAILURE_ADDITIONAL_FINE
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle flee choice correctly', () => {
    const game = plainShipGame();
    const fleeChance = game.inspectionManager.getInspectionFleeChance();
    const unitRoll = fc.double({
      min: 0,
      max: 1,
      maxExcluded: true,
      noNaN: true,
    });

    fc.assert(
      fc.property(
        unitRoll,
        unitRoll,
        fc.boolean(),
        (escapeRoll, inspectionRoll, carriesRestricted) => {
          const [restrictedGood] =
            RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.safe;
          createTestGameState(
            game.state,
            {
              ship: {
                cargo: carriesRestricted
                  ? [{ good: restrictedGood, qty: 1, buyPrice: 10 }]
                  : [],
              },
            },
            game
          );

          const outcome = game.inspectionManager.resolveInspectionFlee(
            escapeRoll,
            inspectionRoll
          );

          expect(outcome.success).toBe(escapeRoll < fleeChance);
          // Should apply fuel and hull costs (Requirement 5.9)
          expect(outcome.costs.fuel).toBe(INSPECTION_CONFIG.FLEE.FUEL_COST);
          expect(outcome.costs.hull).toBe(INSPECTION_CONFIG.FLEE.HULL_COST);
          expect(outcome).not.toHaveProperty('triggerPatrolCombat');

          if (outcome.success) {
            expect(outcome.costs.credits ?? 0).toBe(0);
            expect(outcome.rewards.factionRep).toEqual({
              authorities: INSPECTION_CONFIG.FLEE.AUTHORITY_REP_PENALTY,
            });
            return true;
          }

          // Caught: fined for resisting, then inspected, with no goodwill
          const inspectionFine = carriesRestricted
            ? INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE
            : 0;
          expect(outcome.costs.credits).toBe(
            INSPECTION_CONFIG.FLEE.FAILURE_FINE + inspectionFine
          );
          expect(Boolean(outcome.costs.restrictedGoodsConfiscated)).toBe(
            carriesRestricted
          );
          expect(outcome.rewards.factionRep.authorities).toBe(
            INSPECTION_CONFIG.FLEE.AUTHORITY_REP_PENALTY +
              (carriesRestricted
                ? INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS
                : 0)
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply security level scaling for hidden cargo discovery', () => {
    const game = plainShipGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }), // System ID
        (systemId) => {
          const gameState = game.state;
          const zone = game.getDangerZone(systemId);

          // Create hidden cargo
          const hiddenCargo = [
            {
              good: COMMODITY_TYPES[0],
              qty: 1,
              buyPrice: 10,
            },
          ];

          createTestGameState(
            gameState,
            {
              ship: { hiddenCargo },
              player: { currentSystem: systemId },
            },
            game
          );

          const outcome = game.inspectionManager.resolveInspection('cooperate');

          // Compute the seeded RNG value the manager will use
          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            systemId
          );

          // Expected discovery chance scales with security level (Requirement 11.8)
          const securityMultiplier = securityLevel(zone, systemId);
          const discoveryChance = hiddenCargoDiscoveryChance(zone, systemId, 1);

          // Verify security level scaling is applied correctly
          if (systemId === 0 || systemId === 1) {
            // Core systems should use core multiplier (2x)
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core
            );
          } else if (zone === 'safe') {
            // Other safe systems should use safe multiplier (1.5x)
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.safe
            );
          } else if (zone === 'contested') {
            // Contested systems should use contested multiplier (1x)
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.contested
            );
          } else if (zone === 'dangerous') {
            // Dangerous systems should use dangerous multiplier (0.5x)
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.dangerous
            );
          }

          // Discovery should match expected probability using seeded RNG
          const shouldDiscover = seededRng < discoveryChance;
          const wasDiscovered = outcome.costs?.hiddenCargoConfiscated === true;
          expect(wasDiscovered).toBe(shouldDiscover);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply reputation penalties correctly for violations', () => {
    const game = plainShipGame();

    fc.assert(
      fc.property(
        fc.boolean(), // Has restricted goods
        fc.boolean(), // Has hidden cargo
        (hasRestrictedGoods, hasHiddenCargo) => {
          const gameState = game.state;

          // Use actually restricted goods for system 0 (Sol, safe zone)
          const cargo = hasRestrictedGoods
            ? [{ good: 'electronics', qty: 1, buyPrice: 10 }]
            : [];
          const hiddenCargo = hasHiddenCargo
            ? [{ good: COMMODITY_TYPES[1], qty: 1, buyPrice: 10 }]
            : [];

          createTestGameState(
            gameState,
            {
              ship: { cargo, hiddenCargo },
            },
            game
          );

          const outcome = game.inspectionManager.resolveInspection('cooperate');

          // Compute the seeded RNG value the manager will use
          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            gameState.player.currentSystem
          );

          // Check reputation penalties are applied correctly
          if (hasRestrictedGoods) {
            // Should apply restricted goods penalty (Requirement 5.11)
            expect(outcome.rewards.factionRep.authorities).toBeLessThanOrEqual(
              INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN +
                INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS
            );
          }

          // Hidden cargo discovery depends on seeded RNG and security level
          const systemId = gameState.player.currentSystem;
          const discoveryChance = hiddenCargoDiscoveryChance(
            game.getDangerZone(systemId),
            systemId,
            1
          );

          if (hasHiddenCargo && seededRng < discoveryChance) {
            // Every penalty adds, as the Cooperate preview lists them (Requirement 5.11)
            expect(outcome.rewards.factionRep.authorities).toBe(
              INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN +
                (hasRestrictedGoods
                  ? INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS
                  : 0) +
                INSPECTION_CONFIG.REPUTATION_PENALTIES.HIDDEN_CARGO
            );
            expect(outcome.rewards.factionRep.outlaws).toBe(
              INSPECTION_CONFIG.REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
