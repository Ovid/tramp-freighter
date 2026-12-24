/**
 * @fileoverview Evaluates the trigger conditions that event definitions name
 * by type.
 */

import { getRegion } from '@game/utils/regions.js';

import { CONDITION_TYPES } from './constants/narrative.js';

/**
 * Evaluate a trigger condition against game state.
 *
 * Uses enum+params pattern: each condition has a `type` string
 * and optional parameters. Returns true if the condition is met.
 *
 * @param {import('@game/state/game-state').TriggerCondition|import('@game/state/game-state').TriggerCondition[]|null|undefined} condition - { type, ...params }, array of conditions (AND), or null (always true)
 * @param {import('@game/state/game-state').GameState} gameState - Current game state
 * @param {import('@game/state/game-state').EventContext} [context] - Trigger context (e.g., { system: 4 })
 * @returns {boolean} Whether the condition is met
 */
export function evaluateCondition(condition, gameState, context = {}) {
  if (!condition) return true;

  // Array of conditions: all must pass (AND logic)
  if (Array.isArray(condition)) {
    return condition.every((c) => evaluateCondition(c, gameState, context));
  }

  switch (condition.type) {
    case CONDITION_TYPES.FIRST_VISIT:
      return (
        context.system === undefined ||
        !gameState.world.visitedSystems.includes(context.system)
      );

    case CONDITION_TYPES.FIRST_DOCK: {
      const dockedSystems = gameState.world.narrativeEvents.dockedSystems || [];
      return (
        context.system === undefined || !dockedSystems.includes(context.system)
      );
    }

    case CONDITION_TYPES.IN_REGION:
      return (
        context.system !== undefined &&
        getRegion({ id: context.system }) === condition.region
      );

    case CONDITION_TYPES.DEBT_ABOVE:
      return gameState.player.debt > condition.value;

    case CONDITION_TYPES.DEBT_BELOW:
      return gameState.player.debt < condition.value;

    case CONDITION_TYPES.KARMA_ABOVE:
      return gameState.player.karma > condition.value;

    case CONDITION_TYPES.KARMA_BELOW:
      return gameState.player.karma < condition.value;

    case CONDITION_TYPES.FUEL_BELOW:
      return gameState.ship.fuel < condition.value;

    case CONDITION_TYPES.HULL_BELOW:
      return gameState.ship.hull < condition.value;

    case CONDITION_TYPES.DAYS_PAST:
      return gameState.player.daysElapsed >= condition.value;

    case CONDITION_TYPES.HAS_VISITED:
      return gameState.world.visitedSystems.includes(condition.system);

    case CONDITION_TYPES.HAS_CARGO:
      return gameState.ship.cargo.some((item) => item.good === condition.good);

    case CONDITION_TYPES.FLAG_SET:
      return Boolean(gameState.world.narrativeEvents.flags[condition.flag]);

    case CONDITION_TYPES.FLAG_NOT_SET:
      return !gameState.world.narrativeEvents.flags[condition.flag];

    case CONDITION_TYPES.HAS_PASSENGER:
      return gameState.missions.active.some((m) => m.type === 'passenger');

    case CONDITION_TYPES.HAS_WEALTHY_PASSENGER:
      return gameState.missions.active.some(
        (m) =>
          m.type === 'passenger' &&
          m.passenger?.type === 'wealthy' &&
          m.passenger.satisfaction >= (condition.value ?? 0)
      );

    case CONDITION_TYPES.HAS_FAMILY_PASSENGER:
      return gameState.missions.active.some(
        (m) => m.type === 'passenger' && m.passenger?.type === 'family'
      );

    case CONDITION_TYPES.NPC_REP_ABOVE:
      return (
        (gameState.npcs[condition.npcId]?.rep ?? -Infinity) >= condition.value
      );

    case CONDITION_TYPES.SYSTEMS_VISITED_COUNT:
      return gameState.world.visitedSystems.length >= condition.value;

    case CONDITION_TYPES.QUEST_STAGE:
      return (
        (gameState.quests?.[condition.questId]?.stage ?? -1) === condition.value
      );

    case CONDITION_TYPES.DEBT_ZERO:
      return gameState.player.debt === 0;

    case CONDITION_TYPES.CREDITS_ABOVE:
      return gameState.player.credits >= condition.value;

    case CONDITION_TYPES.HULL_ABOVE:
      return gameState.ship.hull >= condition.value;

    case CONDITION_TYPES.ENGINE_ABOVE:
      return gameState.ship.engine >= condition.value;

    case CONDITION_TYPES.HAS_UPGRADE:
      return gameState.ship.upgrades.includes(condition.upgrade);

    // Whether the job fits is manager logic (fitRefusal), so the
    // dock hands in the answer rather than this copying it
    case CONDITION_TYPES.COLE_FAVOR_OFFERABLE:
      return context.coleFavorOfferable === true;

    default:
      return false;
  }
}
