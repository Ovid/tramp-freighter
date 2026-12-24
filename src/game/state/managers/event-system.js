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
 *   & Record<typeof EVENT_NAMES.DOCKED, import('@game/state/game-state').DockedEvent>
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

/**
 * EventSystemManager - Bridges imperative game state with React's declarative rendering
 *
 * React components need to re-render when game state changes, but GameCoordinator
 * uses imperative mutations. This manager solves the impedance mismatch by providing
 * an event system that React components can subscribe to via useGameEvent hook.
 *
 * Without this bridge, components would either need to poll for changes (inefficient)
 * or GameCoordinator would need React-specific knowledge (coupling violation).
 * The event system maintains clean separation while enabling reactive UI updates.
 */
export class EventSystemManager {
  /**
   * @param {{onSubscriberError?: () => void}} [options]
   *   onSubscriberError runs after a subscriber's error is logged; the other
   *   subscribers still run
   */
  constructor({ onSubscriberError } = {}) {
    this.onSubscriberError = onSubscriberError;
    // Supports multiple UI components subscribing to same state changes
    // Built dynamically from EVENT_NAMES so new events only need to be added in event-names.js
    /** @type {Record<string, StoredCallback[]>} */
    this.subscribers = {};
    for (const eventName of Object.values(EVENT_NAMES)) {
      this.subscribers[eventName] = [];
    }
  }

  /**
   * Subscribe to state change events for Bridge Pattern integration
   *
   * @template {string} K
   * @param {K} eventType - Event type to subscribe to:
   *   - creditsChanged: (number) - Player's current credits
   *   - debtChanged: (number) - Player's current debt
   *   - fuelChanged: (number) - Ship fuel in units
   *   - cargoChanged: (Array<CargoStack>) - Ship cargo array with stacks
   *   - cargoCapacityChanged: (number) - Ship cargo capacity in units
   *   - hiddenCargoChanged: (Array<CargoStack>) - Ship hidden cargo array with stacks
   *   - locationChanged: (number) - Current system ID
   *   - timeChanged: (number) - Days elapsed since game start
   *   - priceKnowledgeChanged: (Object) - Price knowledge database
   *   - activeEventsChanged: (Array) - Active economic events
   *   - shipConditionChanged: (Object) - {hull, engine, lifeSupport} percentages
   *   - conditionWarning: (Array) - Warning objects for low condition systems
   *   - shipNameChanged: (string) - Ship name
   *   - upgradesChanged: (Array<string>) - Installed upgrade IDs
   *   - quirksChanged: (Array<string>) - Ship quirk IDs
   *   - dialogueChanged: (Object) - Current dialogue state
   *   - factionRepChanged: (Object) - Faction reputation object with authorities, outlaws, etc.
   *   - encounterTriggered: (Object) - Danger system encounter event with type and encounter data
   *   - karmaChanged: (number) - Player karma value for reputation and encounter outcomes
   * @param {EventCallback<K>} callback - Function to call when event occurs, receives event data as parameter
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
   * Unsubscribe from state change events
   *
   * @template {string} K
   * @param {K} eventType - Event type to unsubscribe from
   * @param {EventCallback<K>} callback - Callback function to remove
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
   * Emit event to all registered subscribers. They get a read-only view of
   * the payload, since many payloads hold live state below the top level:
   * only the owning manager writes a slice. The same object gives the same
   * view, so a re-sent unchanged payload still compares equal.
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
   * Get subscribers object for testing purposes
   *
   * @returns {Record<string, StoredCallback[]>} The subscribers object
   */
  getSubscribers() {
    return this.subscribers;
  }
}
