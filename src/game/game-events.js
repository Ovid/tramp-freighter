/**
 * @fileoverview Rolls, expires, and looks up economic events. The kinds of
 * event are in data/economic-events.js, and EventsManager owns the active
 * ones.
 */

import {
  CORE_SYSTEM_IDS,
  ECONOMIC_EVENTS,
  MINING_SPECTRAL_CLASSES,
} from './data/economic-events.js';
import { SeededRandom, withGameSeed } from './utils/seeded-random.js';
import { isWormholeConnected } from './utils/wormhole-graph.js';

/** @typedef {import('@game/state/game-state').EconomicEvent} EconomicEvent */
/** @typedef {import('@game/state/game-state').StarSystem} StarSystem */
/**
 * @typedef {object} EconomicEventType
 * @property {string} name
 * @property {string} description
 * @property {[number, number]} duration - [min, max] days
 * @property {Record<string, number>} modifiers - Price multiplier per good
 * @property {number} chance - Daily chance per eligible system
 * @property {'any'|'core'|'mining'} targetSystems
 */

export class EconomicEventsSystem {
  static EVENT_TYPES = ECONOMIC_EVENTS;

  /**
   * Returns the events active today: those still running, plus any that start.
   * Each type starts at most one event a day, and a system holds only one event
   * at a time. Changes no state, so the caller stores the result. Call it once a
   * day: a second call can start more events.
   *
   * @param {{player: {daysElapsed: number}, world: {activeEvents: EconomicEvent[]}}|null|undefined} gameState
   * @param {StarSystem[]|null|undefined} starData
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   * @param {string} gameSeed - state.meta.seed
   * @returns {EconomicEvent[]}
   */
  static updateEvents(gameState, starData, wormholeData, gameSeed) {
    if (!gameState || !starData) {
      return [];
    }

    const currentDay = gameState.player.daysElapsed;
    let activeEvents = gameState.world.activeEvents;

    activeEvents = EconomicEventsSystem.removeExpiredEvents(
      activeEvents,
      currentDay
    );

    for (const [eventTypeKey, eventType] of Object.entries(
      EconomicEventsSystem.EVENT_TYPES
    )) {
      for (const system of starData) {
        // Events only matter where the player can trade (ADR 0002)
        if (!isWormholeConnected(system.id, starData, wormholeData)) continue;

        if (activeEvents.some((event) => event.systemId === system.id)) {
          continue;
        }

        if (!EconomicEventsSystem.isSystemEligible(system, eventType)) {
          continue;
        }

        const seed = withGameSeed(
          gameSeed,
          `event_${eventTypeKey}_${system.id}_${currentDay}`
        );
        const rng = new SeededRandom(seed);
        const roll = rng.next();

        if (roll < eventType.chance) {
          const newEvent = EconomicEventsSystem.createEvent(
            eventTypeKey,
            system.id,
            currentDay,
            gameSeed
          );
          activeEvents.push(newEvent);

          break;
        }
      }
    }

    return activeEvents;
  }

  /**
   * @param {StarSystem|null|undefined} system
   * @param {EconomicEventType|null|undefined} eventType
   * @returns {boolean}
   */
  static isSystemEligible(system, eventType) {
    if (!system || !eventType) {
      return false;
    }

    const targetSystems = eventType.targetSystems;

    if (targetSystems === 'any') {
      return true;
    }

    if (targetSystems === 'core') {
      return CORE_SYSTEM_IDS.includes(system.id);
    }

    if (targetSystems === 'mining') {
      const spectralLetter = system.type?.charAt(0).toUpperCase();
      return MINING_SPECTRAL_CLASSES.includes(spectralLetter);
    }

    return false;
  }

  /**
   * Returns a new event. Its length is seeded, so a reload can't re-roll it.
   *
   * @param {string} eventTypeKey
   * @param {number} systemId
   * @param {number} currentDay - The event's first day
   * @param {string} gameSeed - state.meta.seed
   * @returns {EconomicEvent}
   * @throws {Error} If the event type is unknown
   */
  static createEvent(eventTypeKey, systemId, currentDay, gameSeed) {
    const eventType = EconomicEventsSystem.EVENT_TYPES[eventTypeKey];

    if (!eventType) {
      throw new Error(`Unknown event type: ${eventTypeKey}`);
    }

    const id = `${eventTypeKey}_${systemId}_${currentDay}`;

    const seed = withGameSeed(gameSeed, `duration_${id}`);
    const rng = new SeededRandom(seed);
    const [minDuration, maxDuration] = eventType.duration;
    const duration =
      minDuration + Math.floor(rng.next() * (maxDuration - minDuration + 1));

    const endDay = currentDay + duration;

    const modifiers = { ...eventType.modifiers };

    return {
      id,
      type: eventTypeKey,
      systemId,
      startDay: currentDay,
      endDay,
      modifiers,
    };
  }

  /**
   * Returns the events still running, repaired to match the current event
   * types. An event runs through its `endDay`.
   *
   * @param {EconomicEvent[]} activeEvents
   * @param {number} currentDay
   * @returns {EconomicEvent[]}
   */
  static removeExpiredEvents(activeEvents, currentDay) {
    if (!Array.isArray(activeEvents)) {
      return [];
    }

    return activeEvents
      .filter((event) => {
        if (event.endDay < currentDay) return false;
        // Old saves may hold a retired event type, such as supply_glut
        if (!Object.hasOwn(EconomicEventsSystem.EVENT_TYPES, event.type))
          return false;
        return true;
      })
      .map((event) => {
        // Known, because the filter dropped every other type
        const typeDef = /** @type {EconomicEventType} */ (
          EconomicEventsSystem.EVENT_TYPES[event.type]
        );
        const validModifiers = typeDef.modifiers;
        /** @type {Record<string, number>} */
        const sanitized = {};
        for (const [key, modifier] of Object.entries(event.modifiers || {})) {
          if (key in validModifiers) {
            sanitized[key] = modifier;
          }
        }
        // Old saves may hold only retired modifiers; an event with none would
        // move no prices, yet still block new events in its system
        const modifiers =
          Object.keys(sanitized).length > 0 ? sanitized : { ...validModifiers };
        return { ...event, modifiers };
      });
  }

  /**
   * @param {number} systemId
   * @param {EconomicEvent[]} activeEvents
   * @returns {EconomicEvent|null}
   */
  static getActiveEventForSystem(systemId, activeEvents) {
    if (!Array.isArray(activeEvents)) {
      return null;
    }

    return activeEvents.find((event) => event.systemId === systemId) || null;
  }
}
