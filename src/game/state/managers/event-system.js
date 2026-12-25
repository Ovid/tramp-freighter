/**
 * @fileoverview The publish and subscribe system that tells the UI, and other
 * managers, that state changed.
 */

import { EVENT_NAMES } from '@game/event-names.js';
import { readOnlyView } from '@game/state/read-only-view.js';

/**
 * The one declaration of every typed event payload: the emit and subscribe
 * types here and useGameEvent's return type all read it, so tsc rejects an
 * emitter whose payload differs from what subscribers are told. A state
 * event's payload is its EVENT_STATE_MAP extractor's return type. Events
 * missing from the map carry unknown. The keys come from EVENT_NAMES, so
 * renaming an event's string cannot silently drop it from the map.
 *
 * @typedef {typeof import('@game/state/event-state-map.js').EVENT_STATE_MAP} StateMap
 * @typedef {{[K in keyof StateMap]: ReturnType<StateMap[K]>}
 *   & Record<typeof EVENT_NAMES.ACHIEVEMENT_UNLOCKED, import('@game/state/game-state').AchievementUnlockedEvent>
 *   & Record<typeof EVENT_NAMES.DOCKED | typeof EVENT_NAMES.UNDOCKED, import('@game/state/game-state').DockedEvent>
 *   & Record<typeof EVENT_NAMES.JUMP_COMPLETED, number>
 *   & Record<typeof EVENT_NAMES.PAVONIS_RUN_TRIGGERED, number>
 *   & Record<typeof EVENT_NAMES.CONDITION_WARNING, import('@game/state/managers/ship.js').ConditionWarning>
 *   & Record<typeof EVENT_NAMES.EXOTIC_MATTER_COLLECTED, {count: number, total: number}>
 *   & Record<typeof EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED, {reason: import('@game/state/game-state').PassengerMoodReason}>
 *   & Record<typeof EVENT_NAMES.ENCOUNTER_TRIGGERED, import('@game/state/game-state').EncounterData>
 *   & Record<typeof EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, import('@game/state/game-state').NarrativeStep | null>
 *   & Record<typeof EVENT_NAMES.GOOD_BOUGHT, {restricted: boolean}>
 *   & Record<typeof EVENT_NAMES.GOOD_SOLD, {imported: boolean}>
 *   & Record<typeof EVENT_NAMES.JUMPING_CHANGED, boolean>
 *   & Record<typeof EVENT_NAMES.SAVES_SUSPENDED, true>
 *   & Record<typeof EVENT_NAMES.LOAD_FAILED, {message: string | null}>} EventPayloads
 */

/**
 * @template {string} K
 * @typedef {K extends keyof EventPayloads ? EventPayloads[K] : unknown} EventPayload
 */

/**
 * @template {string} K
 * @typedef {(data: EventPayload<K>) => void} EventCallback
 */

// A rest tuple, so a mapped event must carry its payload (a subscriber reads
// it unchecked) while an unmapped one may still be sent with none.
/**
 * @template {string} K
 * @typedef {K extends keyof EventPayloads ? [data: EventPayloads[K]] : [data?: unknown]} EmitArgs
 */
/** @typedef {<K extends string>(...args: [eventName: K, ...rest: EmitArgs<K>]) => void} EmitFn */
/** @typedef {<K extends string>(eventName: K, callback: EventCallback<K>) => void} SubscribeFn */

// The bus stores every event's callbacks in one table, so it forgets which
// payload each takes; the generic subscribe and emit signatures keep each
// name paired with its own payload.
/** @typedef {(data: unknown) => void} StoredCallback */

export class EventSystemManager {
  /**
   * @param {{onSubscriberError?: () => void}} [options]
   *   onSubscriberError runs after a subscriber's error is logged
   */
  constructor({ onSubscriberError } = {}) {
    this.onSubscriberError = onSubscriberError;
    /** @type {Record<string, StoredCallback[]>} */
    this.subscribers = {};
    for (const eventName of Object.values(EVENT_NAMES)) {
      this.subscribers[eventName] = [];
    }
  }

  /**
   * Calls `callback` with the payload each time `eventType` is emitted. An
   * event missing from EVENT_NAMES is ignored with a warning.
   *
   * @template {string} K
   * @param {K} eventType
   * @param {EventCallback<K>} callback
   */
  subscribe(eventType, callback) {
    if (!this.subscribers[eventType]) {
      console.warn(
        `[${this.constructor.name}]`,
        `Unknown event type: ${eventType}`
      );
      return;
    }

    this.subscribers[eventType].push(/** @type {StoredCallback} */ (callback));
  }

  /**
   * Ignores an unknown event, or a callback that was never subscribed.
   *
   * @template {string} K
   * @param {K} eventType
   * @param {EventCallback<K>} callback
   */
  unsubscribe(eventType, callback) {
    if (!this.subscribers[eventType]) {
      return;
    }

    const index = this.subscribers[eventType].indexOf(
      /** @type {StoredCallback} */ (callback)
    );
    if (index > -1) {
      this.subscribers[eventType].splice(index, 1);
    }
  }

  /**
   * Calls every subscriber with a read-only view of the payload, since many
   * payloads hold live state below the top level and only the owning manager
   * writes a slice. The same object gives the same view, so a re-sent unchanged
   * payload still compares equal. A subscriber that throws is logged, and stops
   * neither the others nor the caller. An event missing from EVENT_NAMES is
   * ignored with a warning.
   *
   * @type {EmitFn}
   */
  emit(eventType, ...[data]) {
    if (!this.subscribers[eventType]) {
      console.warn(
        `[${this.constructor.name}]`,
        `Unknown event type in emit(): ${eventType}. Check EVENT_NAMES in event-names.js.`
      );
      return;
    }

    const payload = readOnlyView(data);
    this.subscribers[eventType].forEach((callback) => {
      try {
        callback(payload);
      } catch (error) {
        console.error(
          `[${this.constructor.name}]`,
          `Error in ${eventType} subscriber:`,
          error
        );
        this.onSubscriberError?.();
      }
    });
  }

  /**
   * For tests only.
   *
   * @returns {Record<string, StoredCallback[]>}
   */
  getSubscribers() {
    return this.subscribers;
  }
}
