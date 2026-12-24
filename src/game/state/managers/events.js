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

/** Events that change what getActiveEventForSystem reads. */
export const ACTIVE_EVENT_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
]);

/** @extends {BaseManager<EventsCapabilities>} */
export class EventsManager extends BaseManager {
  getActiveEvents() {
    const ownState = this.capabilities.getOwnState();
    return ownState.activeEvents;
  }

  /**
   * Replaces the active events and announces them. The daily roll goes through
   * rollEvents instead.
   *
   * @param {import('@game/state/game-state').EconomicEvent[]} newEvents
   */
  updateActiveEvents(newEvents) {
    this.capabilities.getOwnState().activeEvents = newEvents;
    this.capabilities.emit(EVENT_NAMES.ACTIVE_EVENTS_CHANGED, newEvents);
    this.capabilities.markDirty();
  }

  /** @param {number} systemId */
  getActiveEventForSystem(systemId) {
    const activeEvents = this.getActiveEvents();
    return activeEvents.find((event) => event.systemId === systemId) || null;
  }

  /** @param {string} eventTypeKey */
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
   * Starts new economic events for `day` and drops expired ones, without
   * announcing them; announceActiveEvents does that.
   *
   * @param {number} day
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

  announceActiveEvents() {
    this.capabilities.emit(
      EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
      this.capabilities.getOwnState().activeEvents
    );
  }
}
