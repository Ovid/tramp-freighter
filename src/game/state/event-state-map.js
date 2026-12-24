/**
 * @fileoverview Says which piece of state each state event stands for. Events
 * that announce something happening, such as a failed save, are not here.
 */

import { EVENT_NAMES } from '@game/event-names.js';

/**
 * Declarative mapping from event names to state extraction functions.
 *
 * Each entry maps an EVENT_NAME to a function (state) => value that extracts
 * the relevant slice of game state for that event. Used by useGameEvent to
 * initialize component state from the current game state, and by the
 * coordinator to re-emit every entry when a new or loaded state is
 * installed, so an entry here is all a new state event needs.
 *
 * Events NOT listed here are "direct-data" events: they pass data through
 * the event payload rather than extracting from state (e.g., ENCOUNTER_TRIGGERED,
 * CONDITION_WARNING, SAVE_FAILED, SAVES_SUSPENDED, UNEXPECTED_ERROR, animation/signal events).
 *
 * @satisfies {Record<string, (state: import('@game/state/game-state').GameState) => unknown>}
 */
export const EVENT_STATE_MAP = {
  // Player resources
  [EVENT_NAMES.CREDITS_CHANGED]: (state) => state.player.credits,
  [EVENT_NAMES.DEBT_CHANGED]: (state) => state.player.debt,
  [EVENT_NAMES.FINANCE_CHANGED]: (state) => state.player.finance || null,

  // Ship systems
  [EVENT_NAMES.FUEL_CHANGED]: (state) => state.ship.fuel,
  [EVENT_NAMES.SHIP_CONDITION_CHANGED]: (state) => ({
    hull: state.ship.hull,
    engine: state.ship.engine,
    lifeSupport: state.ship.lifeSupport,
  }),
  [EVENT_NAMES.SHIP_NAME_CHANGED]: (state) => state.ship.name,

  // Cargo & inventory
  [EVENT_NAMES.CARGO_CHANGED]: (state) => state.ship.cargo,
  [EVENT_NAMES.CARGO_CAPACITY_CHANGED]: (state) => state.ship.cargoCapacity,
  [EVENT_NAMES.FUEL_CAPACITY_CHANGED]: (state) => state.ship.fuelCapacity,
  [EVENT_NAMES.HIDDEN_CARGO_CHANGED]: (state) => state.ship.hiddenCargo,

  // Navigation & location
  [EVENT_NAMES.LOCATION_CHANGED]: (state) => state.player.currentSystem,
  [EVENT_NAMES.DOCKED_CHANGED]: (state) => state.player.docked,

  // Time & events
  [EVENT_NAMES.TIME_CHANGED]: (state) => state.player.daysElapsed,
  [EVENT_NAMES.ACTIVE_EVENTS_CHANGED]: (state) => state.world.activeEvents,

  // Economy & trading
  [EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED]: (state) => state.world.priceKnowledge,

  // Upgrades & quirks
  [EVENT_NAMES.UPGRADES_CHANGED]: (state) => state.ship.upgrades,
  [EVENT_NAMES.QUIRKS_CHANGED]: (state) => state.ship.quirks,

  // Encounters
  [EVENT_NAMES.ENCOUNTER_CHANGED]: (state) => state.world.openEncounter,

  // Dialogue & NPCs
  [EVENT_NAMES.DIALOGUE_CHANGED]: (state) => state.dialogue,
  [EVENT_NAMES.NPCS_CHANGED]: (state) => state.npcs || {},

  // Factions & karma
  [EVENT_NAMES.FACTION_REP_CHANGED]: (state) => state.player.factions || {},
  [EVENT_NAMES.KARMA_CHANGED]: (state) => state.player.karma || 0,

  // Missions & quests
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

  // Achievements
  [EVENT_NAMES.ACHIEVEMENTS_CHANGED]: (state) => state.achievements || {},

  // Preferences
  [EVENT_NAMES.PREFERENCES_CHANGED]: (state) => state.preferences || {},
};
