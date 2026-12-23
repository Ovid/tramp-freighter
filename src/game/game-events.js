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

/**
 * EconomicEventsSystem - Manages random economic events that affect commodity prices
 *
 * Events are temporary market conditions that create trading opportunities and challenges.
 * Each event type has specific triggers, duration, and price modifiers.
 */
export class EconomicEventsSystem {
  /**
   * Event type definitions, from data/economic-events.js
   *
   * @type {Record<string, EconomicEventType>}
   */
  static EVENT_TYPES = ECONOMIC_EVENTS;

  /**
   * Update events for new day - trigger new events and remove expired ones
   *
   * @param {{player: {daysElapsed: number}, world: {activeEvents: EconomicEvent[]}}|null|undefined} gameState
   * @param {StarSystem[]|null|undefined} starData - Star system data
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   * @param {string} gameSeed - state.meta.seed
   * @returns {EconomicEvent[]} Updated active events array
   */
  static updateEvents(gameState, starData, wormholeData, gameSeed) {
    if (!gameState || !starData) {
      return [];
    }

    const currentDay = gameState.player.daysElapsed;
    let activeEvents = gameState.world.activeEvents;

    // Remove expired events
    activeEvents = EconomicEventsSystem.removeExpiredEvents(
      activeEvents,
      currentDay
    );

    // Try to trigger new events
    for (const [eventTypeKey, eventType] of Object.entries(
      EconomicEventsSystem.EVENT_TYPES
    )) {
      // Check each system for potential event trigger
      for (const system of starData) {
        // Events only matter where the player can trade (ADR 0002)
        if (!isWormholeConnected(system.id, starData, wormholeData)) continue;

        // Skip if system already has an active event
        if (activeEvents.some((event) => event.systemId === system.id)) {
          continue;
        }

        // Check if system is eligible for this event type
        if (!EconomicEventsSystem.isSystemEligible(system, eventType)) {
          continue;
        }

        // Roll for event trigger using seeded random
        const seed = withGameSeed(
          gameSeed,
          `event_${eventTypeKey}_${system.id}_${currentDay}`
        );
        const rng = new SeededRandom(seed);
        const roll = rng.next();

        if (roll < eventType.chance) {
          // Event triggered!
          const newEvent = EconomicEventsSystem.createEvent(
            eventTypeKey,
            system.id,
            currentDay,
            gameSeed
          );
          activeEvents.push(newEvent);

          // Only one event per system, so break after creating one
          break;
        }
      }
    }

    return activeEvents;
  }

  /**
   * Check if system is eligible for event type based on target criteria
   *
   * @param {StarSystem|null|undefined} system - Star system data
   * @param {EconomicEventType|null|undefined} eventType - Event type definition
   * @returns {boolean} True if eligible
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
   * Create new event instance with unique ID and randomized duration
   *
   * @param {string} eventTypeKey - Event type identifier
   * @param {number} systemId - Target system ID
   * @param {number} currentDay - Current game day
   * @param {string} gameSeed - state.meta.seed
   * @returns {EconomicEvent} Event instance
   */
  static createEvent(eventTypeKey, systemId, currentDay, gameSeed) {
    const eventType = EconomicEventsSystem.EVENT_TYPES[eventTypeKey];

    if (!eventType) {
      throw new Error(`Unknown event type: ${eventTypeKey}`);
    }

    // Generate unique event ID
    const id = `${eventTypeKey}_${systemId}_${currentDay}`;

    // Randomize duration within range using seeded random
    const seed = withGameSeed(gameSeed, `duration_${id}`);
    const rng = new SeededRandom(seed);
    const [minDuration, maxDuration] = eventType.duration;
    const duration =
      minDuration + Math.floor(rng.next() * (maxDuration - minDuration + 1));

    // Calculate end day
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
   * Remove expired events where currentDay > endDay
   *
   * @param {EconomicEvent[]} activeEvents - Current active events
   * @param {number} currentDay - Current game day
   * @returns {EconomicEvent[]} Filtered active events
   */
  static removeExpiredEvents(activeEvents, currentDay) {
    if (!Array.isArray(activeEvents)) {
      return [];
    }

    return activeEvents
      .filter((event) => {
        // Remove expired events
        if (event.endDay < currentDay) return false;
        // Remove events whose type no longer exists (e.g. supply_glut from old saves)
        if (!Object.hasOwn(EconomicEventsSystem.EVENT_TYPES, event.type))
          return false;
        return true;
      })
      .map((event) => {
        // Sanitize modifiers to match current EVENT_TYPES definition (old saves
        // may carry stale modifier keys from previous versions)
        // The filter above dropped events whose type no longer exists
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
        // If all stored modifiers were stale, fall back to canonical modifiers
        // so the event still affects trading instead of becoming a zombie that
        // blocks the system from getting new events
        const modifiers =
          Object.keys(sanitized).length > 0 ? sanitized : { ...validModifiers };
        return { ...event, modifiers };
      });
  }

  /**
   * Get active event for a specific system
   *
   * @param {number} systemId - System identifier
   * @param {EconomicEvent[]} activeEvents - Active events list
   * @returns {EconomicEvent|null} Active event or null
   */
  static getActiveEventForSystem(systemId, activeEvents) {
    if (!Array.isArray(activeEvents)) {
      return null;
    }

    return activeEvents.find((event) => event.systemId === systemId) || null;
  }
}
