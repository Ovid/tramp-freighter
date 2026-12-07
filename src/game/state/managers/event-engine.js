import { evaluateCondition } from '@game/event-conditions.js';
import { seededFallback } from '@game/utils/seeded-random.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {import('@game/state/game-state').EventDefinition} EventDefinition
 * @typedef {import('@game/state/capabilities.js').EventEngineCapabilities} EventEngineCapabilities
 */

/**
 * EventEngineManager — generic event trigger/eligibility/priority engine.
 *
 * Handles registration, eligibility checking, and priority sorting for
 * all event types (narrative, danger, future types). Does NOT handle
 * resolution logic or UI rendering — those are dispatched by category.
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').EventEngineCapabilities>}
 */
export class EventEngineManager extends BaseManager {
  /** @param {EventEngineCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    /** @type {EventDefinition[]} */
    this.events = [];
  }

  /**
   * Remove all registered events.
   * Call before re-registering to prevent duplicate accumulation.
   */
  clearEvents() {
    this.events = [];
  }

  /**
   * Register a single event definition.
   * @param {EventDefinition} event
   */
  registerEvent(event) {
    this.events.push(event);
  }

  /**
   * Register an array of event definitions.
   * @param {EventDefinition[]} events
   */
  registerEvents(events) {
    events.forEach((e) => this.registerEvent(e));
  }

  /**
   * Look up an event by ID (used for chain resolution).
   * @param {string} id - Event ID
   * @returns {EventDefinition|null} Event definition or null
   */
  getEventById(id) {
    return this.events.find((e) => e.id === id) || null;
  }

  /**
   * Check for eligible events of the given type.
   *
   * Filters by type, evaluates conditions, checks once/cooldown,
   * rolls chance, sorts by priority, and returns the winner.
   *
   * @param {string} eventType - 'dock' | 'jump' | 'time' | 'condition'
   * @param {import('@game/state/game-state').EventContext} context
   * @param {(() => number)|number} rngFn - RNG source: a function returning 0-1 (called per event),
   *   or a single number for backwards compat (applied to all events). Defaults to a fixed seed.
   * @returns {EventDefinition|null} Winning event or null
   */
  checkEvents(eventType, context = {}, rngFn = seededFallback('event-engine')) {
    // Backwards compat: if a number is passed, convert to a function
    const rollFn = typeof rngFn === 'function' ? rngFn : () => rngFn;

    const state = this.capabilities.getState();
    const { narrativeEvents } = state.world;

    const eligible = this.events.filter((event) => {
      // Type match
      if (event.type !== eventType) return false;

      // System match (if specified)
      if (
        event.trigger.system != null &&
        event.trigger.system !== context.system
      ) {
        return false;
      }

      // Once-only check
      if (event.once && narrativeEvents.fired.includes(event.id)) return false;

      // Cooldown check
      if (event.cooldown && narrativeEvents.cooldowns[event.id] != null) {
        if (state.player.daysElapsed < narrativeEvents.cooldowns[event.id]) {
          return false;
        }
      }

      // Condition check
      if (event.trigger.condition) {
        if (!evaluateCondition(event.trigger.condition, state, context)) {
          return false;
        }
      }

      // Chance roll — each event gets its own independent roll
      let chance = event.trigger.chance;
      if (typeof chance === 'string') {
        chance = context.chances?.[chance] ?? 0;
      } else if (typeof chance === 'function') {
        chance = chance(state);
      }
      if (rollFn() >= chance) return false;

      return true;
    });

    if (eligible.length === 0) return null;

    // Sort by priority (descending) — highest priority wins
    eligible.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    return eligible[0];
  }

  /**
   * Mark an event as fired (for once-only tracking).
   * @param {string} eventId
   */
  markFired(eventId) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.fired.includes(eventId)) {
      ownState.fired.push(eventId);
    }
    this.capabilities.markDirty();
  }

  /**
   * Records that the player has docked at `systemId`. Saves without a
   * docked list are left alone.
   * @param {number} systemId
   */
  markDocked(systemId) {
    const docked = this.capabilities.getOwnState()?.dockedSystems;
    if (docked && !docked.includes(systemId)) {
      docked.push(systemId);
    }
    this.capabilities.markDirty();
  }

  /**
   * Set cooldown for an event.
   * @param {string} eventId
   * @param {number} cooldownDays
   */
  setCooldown(eventId, cooldownDays) {
    this.capabilities.getOwnState().cooldowns[eventId] =
      this.capabilities.getDaysElapsed() + cooldownDays;
    this.capabilities.markDirty();
  }

  /**
   * Set a narrative flag (for condition checks).
   * @param {string} flagName
   */
  setFlag(flagName) {
    this.capabilities.getOwnState().flags[flagName] = true;
    this.capabilities.markDirty();
  }

  /**
   * Get all narrative flags.
   * @returns {Record<string, boolean>} Current narrative flags object
   */
  getFlags() {
    return this.capabilities.getOwnState()?.flags ?? {};
  }
}
