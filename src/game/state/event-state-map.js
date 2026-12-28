/**
 * @fileoverview Says which piece of state each state event stands for. An event
 * that only announces something (a failed save), or that carries its data in its
 * payload (a failed load), is not here.
 */

import { EVENT_NAMES } from '@game/event-names.js';

/**
 * An entry is all a new state event needs: useGameEvent reads its first value
 * through it, and the coordinator re-emits every entry when it installs a new
 * or loaded state.
 *
 * @satisfies {Record<string, (state: import('@game/state/game-state').GameState) => unknown>}
 */
export const EVENT_STATE_MAP = {
  // First, because the messages that later events lead to may hold the name
  [EVENT_NAMES.CAPTAIN_NAME_CHANGED]: (state) => state.player.captainName,
  [EVENT_NAMES.CREDITS_CHANGED]: (state) => state.player.credits,
  [EVENT_NAMES.DEBT_CHANGED]: (state) => state.player.debt,
  [EVENT_NAMES.FINANCE_CHANGED]: (state) => state.player.finance || null,
  [EVENT_NAMES.FUEL_CHANGED]: (state) => state.ship.fuel,
  [EVENT_NAMES.SHIP_CONDITION_CHANGED]: (state) => ({
    hull: state.ship.hull,
    engine: state.ship.engine,
    lifeSupport: state.ship.lifeSupport,
  }),
  [EVENT_NAMES.SHIP_LOSS_CHANGED]: (state) => state.world.shipLoss,
  [EVENT_NAMES.SHIP_NAME_CHANGED]: (state) => state.ship.name,
  [EVENT_NAMES.CARGO_CHANGED]: (state) => state.ship.cargo,
  [EVENT_NAMES.CARGO_CAPACITY_CHANGED]: (state) => state.ship.cargoCapacity,
  [EVENT_NAMES.FUEL_CAPACITY_CHANGED]: (state) => state.ship.fuelCapacity,
  [EVENT_NAMES.HIDDEN_CARGO_CHANGED]: (state) => state.ship.hiddenCargo,
  [EVENT_NAMES.LOCATION_CHANGED]: (state) => state.player.currentSystem,
  [EVENT_NAMES.DOCKED_CHANGED]: (state) => state.player.docked,
  [EVENT_NAMES.TIME_CHANGED]: (state) => state.player.daysElapsed,
  [EVENT_NAMES.ACTIVE_EVENTS_CHANGED]: (state) => state.world.activeEvents,
  [EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED]: (state) => state.world.priceKnowledge,
  [EVENT_NAMES.UPGRADES_CHANGED]: (state) => state.ship.upgrades,
  [EVENT_NAMES.QUIRKS_CHANGED]: (state) => state.ship.quirks,
  [EVENT_NAMES.ENCOUNTER_CHANGED]: (state) => state.world.openEncounter,
  [EVENT_NAMES.DIALOGUE_CHANGED]: (state) => state.dialogue,
  [EVENT_NAMES.NPCS_CHANGED]: (state) => state.npcs || {},
  [EVENT_NAMES.FACTION_REP_CHANGED]: (state) => state.player.factions || {},
  [EVENT_NAMES.KARMA_CHANGED]: (state) => state.player.karma || 0,
  [EVENT_NAMES.MISSIONS_CHANGED]: (state) =>
    state.missions || {
      active: [],
      completed: [],
      failed: [],
      board: [],
      boardLastRefresh: 0,
      pendingFailureNotices: [],
    },
  [EVENT_NAMES.QUEST_CHANGED]: (state) => state.quests || {},
  [EVENT_NAMES.ACHIEVEMENTS_CHANGED]: (state) => state.achievements || {},
  [EVENT_NAMES.PREFERENCES_CHANGED]: (state) => state.preferences || {},
};
