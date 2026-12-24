/**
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
 * Returns `baseState` with an empty hold, plenty of credits, and neutral
 * factions. A `ship` or `player` in `overrides` replaces that whole section,
 * these defaults included. Given `game`, also writes the overridden location
 * and day to its real state, which the manager reads too, and sets both its
 * holds, emptying any not overridden.
 *
 * @param {Object} baseState
 * @param {Object} overrides
 * @param {Object} [game]
 * @returns {Object}
 */
function createTestGameState(baseState, overrides = {}, game) {
  const result = {
    ...baseState,
    ship: {
      ...baseState.ship,
      cargo: [],
      hiddenCargo: [],
      ...overrides.ship,
    },
    player: {
      ...baseState.player,
      credits: 10000,
      factions: {
        authorities: 0,
        traders: 0,
        outlaws: 0,
        civilians: 0,
        ...overrides.player?.factions,
      },
      ...overrides.player,
    },
    ...overrides,
  };

  if (game) {
    const internalState = game.state;
    if (overrides.player?.currentSystem !== undefined) {
      internalState.player.currentSystem = overrides.player.currentSystem;
    }
    if (overrides.player?.daysElapsed !== undefined) {
      internalState.player.daysElapsed = overrides.player.daysElapsed;
    }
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
 * Returns the seeded roll (0-1) the inspection manager will use.
 *
 * @param {number} daysElapsed
 * @param {number} currentSystem
 * @returns {number}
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
        fc.integer({ min: 1, max: 5 }), // units of restricted cargo
        (restrictedGoodsCount) => {
          const gameState = game.state;

          // Sol's safe zone restricts electronics, and its core status
          // restricts parts
          const restrictedGoods = [
            ...RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.safe,
            ...RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED,
          ];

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

          // The outcome reports a confiscation as a failure
          expect(outcome).toHaveProperty('success', false);
          expect(outcome.costs).toHaveProperty(
            'credits',
            INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE
          );
          expect(outcome.costs).toHaveProperty(
            'restrictedGoodsConfiscated',
            true
          );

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
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: 1, max: 3 }),
        (systemId, hiddenCargoCount) => {
          const gameState = game.state;
          const zone = game.getDangerZone(systemId);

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

          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            systemId
          );

          const discoveryChance = hiddenCargoDiscoveryChance(zone, systemId, 1);

          if (seededRng < discoveryChance) {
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
        fc.integer({ min: 0, max: 500 }), // varies the seeded roll
        (daysElapsed) => {
          const gameState = game.state;
          gameState.player.daysElapsed = daysElapsed;
          createTestGameState(gameState, {}, game);

          const outcome = game.inspectionManager.resolveInspection('bribe');

          const seededRng = computeInspectionRng(
            daysElapsed,
            gameState.player.currentSystem
          );

          expect(outcome.costs).toHaveProperty('credits', expect.any(Number));
          expect(outcome.costs.credits).toBeGreaterThanOrEqual(
            INSPECTION_CONFIG.BRIBE.COST
          );

          expect(outcome.rewards.factionRep).toHaveProperty(
            'authorities',
            INSPECTION_CONFIG.BRIBE.AUTHORITY_REP_PENALTY
          );

          if (seededRng < INSPECTION_CONFIG.BRIBE.BASE_CHANCE) {
            expect(outcome).toHaveProperty('success', true);
            expect(outcome.costs.credits).toBe(INSPECTION_CONFIG.BRIBE.COST);
          } else {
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
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (systemId) => {
          const gameState = game.state;
          const zone = game.getDangerZone(systemId);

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

          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            systemId
          );

          const securityMultiplier = securityLevel(zone, systemId);
          const discoveryChance = hiddenCargoDiscoveryChance(zone, systemId, 1);

          // Sol and Alpha Centauri are the core systems
          if (systemId === 0 || systemId === 1) {
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core
            );
          } else if (zone === 'safe') {
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.safe
            );
          } else if (zone === 'contested') {
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.contested
            );
          } else if (zone === 'dangerous') {
            expect(securityMultiplier).toBe(
              INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.dangerous
            );
          }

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
        fc.boolean(),
        fc.boolean(),
        (hasRestrictedGoods, hasHiddenCargo) => {
          const gameState = game.state;

          // Sol's safe zone restricts electronics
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

          const seededRng = computeInspectionRng(
            gameState.player.daysElapsed,
            gameState.player.currentSystem
          );

          if (hasRestrictedGoods) {
            expect(outcome.rewards.factionRep.authorities).toBeLessThanOrEqual(
              INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN +
                INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS
            );
          }

          const systemId = gameState.player.currentSystem;
          const discoveryChance = hiddenCargoDiscoveryChance(
            game.getDangerZone(systemId),
            systemId,
            1
          );

          if (hasHiddenCargo && seededRng < discoveryChance) {
            // Every penalty adds, as the Cooperate preview lists them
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
