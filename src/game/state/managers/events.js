/**
 * @fileoverview Owns the active economic events. Not the event bus, which is
 * event-system.js, nor story events, which are event-engine.js.
 */

import { EVENT_NAMES } from '@game/event-names.js';
import { EconomicEventsSystem } from '@game/game-events.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} EventsCapabilities
 *
 * @property {() => {activeEvents: import('@game/state/game-state').EconomicEvent[]}} getOwnState
 *   Returns: { activeEvents: state.world.activeEvents }
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge (read-only for event processing)
 * @property {() => import('@game/state/game-state').WorldState['marketConditions']} getMarketConditions
 *   Returns: state.world.marketConditions (read-only for event processing)
 * @property {function(): string} getGameSeed
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 */

/**
 * Events that change what getActiveEventForSystem reads: the active events.
 */
export const ACTIVE_EVENT_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
]);

/**
 * Events Manager - owns the active economic events: rolls them each new
 * day and answers which event, if any, a system has.
 *
 * @extends {BaseManager<EventsCapabilities>}
 */
export class EventsManager extends BaseManager {
  /**
   * Get active events array
   */
  getActiveEvents() {
    const ownState = this.capabilities.getOwnState();
    return ownState.activeEvents;
  }

  /**
   * Update active events (typically called on day change)
   *
   * This method should be called by external event system logic
   *
   * @param {import('@game/state/game-state').EconomicEvent[]} newEvents - Updated events array
   */
  updateActiveEvents(newEvents) {
    this.capabilities.getOwnState().activeEvents = newEvents;
    this.capabilities.emit(EVENT_NAMES.ACTIVE_EVENTS_CHANGED, newEvents);
    this.capabilities.markDirty();
  }

  /**
   * Get active event for a specific system
   *
   * @param {number} systemId - System identifier
   * @returns Active event or null
   */
  getActiveEventForSystem(systemId) {
    const activeEvents = this.getActiveEvents();
    return activeEvents.find((event) => event.systemId === systemId) || null;
  }

  /**
   * Get event type definition by event type key
   * @param {string} eventTypeKey - Event type identifier
   * @returns Event type definition or null
   */
  getEventType(eventTypeKey) {
    return Object.hasOwn(EconomicEventsSystem.EVENT_TYPES, eventTypeKey)
      ? EconomicEventsSystem.EVENT_TYPES[
          /** @type {keyof typeof EconomicEventsSystem.EVENT_TYPES} */ (
            eventTypeKey
          )
        ]
      : null;
  }

  /**
   * Roll the economic events for a new day: start new ones, drop expired
   * ones. Stored now, announced by announceActiveEvents.
   *
   * @param {number} day - The new day
   */
  rollEvents(day) {
    const stateForCalc = {
      player: { daysElapsed: day },
      world: {
        activeEvents: this.capabilities.getOwnState().activeEvents,
        priceKnowledge: this.capabilities.getPriceKnowledge(),
        marketConditions: this.capabilities.getMarketConditions(),
      },
    };
    this.capabilities.getOwnState().activeEvents =
      EconomicEventsSystem.updateEvents(
        stateForCalc,
        this.capabilities.starData,
        this.capabilities.wormholeData,
        this.capabilities.getGameSeed()
      );
    this.capabilities.markDirty();
  }

  /** Announce the current events */
  announceActiveEvents() {
    this.capabilities.emit(
      EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
      this.capabilities.getOwnState().activeEvents
    );
  }
}
