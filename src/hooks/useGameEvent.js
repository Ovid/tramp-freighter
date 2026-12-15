import { useMemo, useSyncExternalStore } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').GameState} GameState */

/**
 * Payloads of the events that carry their data directly instead of having
 * an EVENT_STATE_MAP entry. The hook returns null until the first emit.
 *
 * @typedef {{
 *   encounterTriggered: import('@game/state/game-state').EncounterData,
 *   narrativeEventTriggered: import('@game/state/game-state').NarrativeEventDefinition,
 *   saveFailed: {message: string},
 *   savesSuspended: {message: string},
 *   unexpectedError: {message: string},
 *   loadFailed: {message: string|null},
 * }} DirectEventPayloads
 */

// Event names arrive as plain strings, and direct-data events have no entry
/** @type {Record<string, ((state: GameState) => unknown) | undefined>} */
const EXTRACTOR_BY_EVENT = EVENT_STATE_MAP;

/**
 * A mapped event's state slice, which exists once a game is loaded.
 *
 * @template {keyof typeof EVENT_STATE_MAP} K
 * @typedef {ReturnType<(typeof EVENT_STATE_MAP)[K]>} MappedEventValue
 */

/**
 * What useGameEvent(K) returns: the state slice for a mapped event, or null
 * before a game is loaded (the title screen); the payload, or null before the
 * first emit, for a direct one.
 *
 * @template {string} K
 * @typedef {K extends keyof typeof EVENT_STATE_MAP ? MappedEventValue<K> | null : K extends keyof DirectEventPayloads ? DirectEventPayloads[K] | null : unknown} EventValue
 */

/**
 * Custom hook for subscribing to GameCoordinator events.
 *
 * This hook implements the Bridge Pattern by connecting React's declarative
 * component model to the imperative GameCoordinator event system.
 *
 * The hook:
 * 1. Starts from a top-level copy of the event's state value
 * 2. Subscribes on mount, then re-reads in case the value changed in between
 * 3. Replaces its value with each event's payload, which re-renders
 * 4. Automatically unsubscribes on unmount
 *
 * React Migration Spec: Requirements 5.2, 5.3, 5.4, 34.1, 34.2, 34.3, 34.4, 34.5
 *
 * @template {string} K
 * @param {K} eventName - Event name from GameCoordinator.subscribers
 * @returns {EventValue<K>} Current state value from the event
 *
 * @example
 * function ResourceBar() {
 *   const credits = useGameEvent(EVENT_NAMES.CREDITS_CHANGED);
 *   const fuel = useGameEvent(EVENT_NAMES.FUEL_CHANGED);
 *   return <div>Credits: {credits}, Fuel: {fuel}</div>;
 * }
 */
export function useGameEvent(eventName) {
  const game = useGame();
  const store = useMemo(
    () => createEventStore(game, eventName),
    [game, eventName]
  );
  // tsc cannot check a value against a conditional type, so the per-event
  // types above are asserted here, not inferred
  return /** @type {EventValue<K>} */ (
    /** @type {unknown} */ (
      useSyncExternalStore(store.subscribe, store.getSnapshot)
    )
  );
}

/**
 * useGameEvent for a component that only renders once a game is loaded, so
 * the title screen's null never reaches it.
 *
 * @template {keyof typeof EVENT_STATE_MAP} K
 * @param {K} eventName - An event with an EVENT_STATE_MAP entry
 * @returns {MappedEventValue<K>} Current state value from the event
 * @throws {Error} If no game is loaded, since rendering then is a sequencing bug
 */
export function useInGameEvent(eventName) {
  const game = useGame();
  game.requireState();
  return /** @type {MappedEventValue<K>} */ (useGameEvent(eventName));
}

/**
 * Re-renders the caller whenever any of the events fires, for a component
 * that reads a facade getter during render. Pass the event list that sits
 * beside the getter, so the two are kept in step in one place.
 *
 * @param {readonly string[]} eventNames - Events the getter's reads depend on
 */
export function useGameEvents(eventNames) {
  const game = useGame();
  // Keyed by the names, not the array, so a list rebuilt each render does
  // not resubscribe
  const key = eventNames.join('|');
  const store = useMemo(
    () => createVersionStore(game, key.split('|')),
    [game, key]
  );
  useSyncExternalStore(store.subscribe, store.getSnapshot);
}

/**
 * A counter that moves on each of the events.
 *
 * @param {GameCoordinator} game
 * @param {string[]} eventNames
 * @returns {{subscribe: function(function(): void): function(): void, getSnapshot: function(): number}}
 */
function createVersionStore(game, eventNames) {
  let version = 0;

  return {
    getSnapshot: () => version,
    subscribe(onStoreChange) {
      const listener = () => {
        version++;
        onStoreChange();
      };
      for (const eventName of eventNames) game.subscribe(eventName, listener);
      // An event emitted between render and subscription is gone and the
      // counter cannot tell, so render once more to read the getter afresh
      listener();
      return () => {
        for (const eventName of eventNames) {
          game.unsubscribe(eventName, listener);
        }
      };
    },
  };
}

/**
 * One event's value as an external store for useSyncExternalStore.
 *
 * The value starts as a copy of state. Events replace it with their payload.
 * Subscribing re-reads state, because an event emitted between render and
 * subscription is gone. That re-read uses a shallow comparison so an
 * unchanged value causes no re-render, which means a change made only below
 * the top level is not caught there.
 *
 * @param {GameCoordinator} game
 * @param {string} eventName - Event name
 * @returns {{subscribe: function(function(): void): function(): void, getSnapshot: function(): unknown}}
 */
function createEventStore(game, eventName) {
  let value = readCurrent(game, eventName);

  return {
    getSnapshot: () => value,
    subscribe(onStoreChange) {
      /** @param {unknown} data */
      const listener = (data) => {
        value = data;
        onStoreChange();
      };
      game.subscribe(eventName, listener);

      const current = readCurrent(game, eventName);
      if (!shallowEqual(value, current)) {
        value = current;
        onStoreChange();
      }

      return () => game.unsubscribe(eventName, listener);
    },
  };
}

/**
 * Read an event's current value as a top-level copy, so the first value
 * behaves like every emitted payload and never changes under a render.
 *
 * @param {GameCoordinator} game
 * @param {string} eventName - Event name
 * @returns {unknown} Copied value, or the value itself for primitives and null
 */
function readCurrent(game, eventName) {
  const value = extractStateForEvent(eventName, game.getState());
  if (Array.isArray(value)) return [...value];
  if (value !== null && typeof value === 'object') return { ...value };
  return value;
}

/**
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean} True if a and b are identical or hold identical top-level entries
 */
function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (
    a === null ||
    b === null ||
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    Array.isArray(a) !== Array.isArray(b)
  ) {
    return false;
  }
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(Reflect.get(a, key), Reflect.get(b, key)))
  );
}

/**
 * Extract state value for a specific event from full game state.
 *
 * Maps event names to their corresponding state extraction logic.
 * This ensures components receive the correct data structure for each event.
 *
 * Returns null if state is not yet initialized (e.g., during title screen).
 * Once game is initialized, fails loudly if state is incomplete to expose bugs.
 *
 * @param {string} eventName - Event name
 * @param {GameState|null} state - Full game state
 * @returns {unknown} Extracted state value for the event, or null if not initialized
 * @throws {Error} If state is initialized but missing required properties
 * @private
 */
function extractStateForEvent(eventName, state) {
  if (!state) return null;
  if (!state.player)
    throw new Error('Invalid game state: player object missing');
  if (!state.ship) throw new Error('Invalid game state: ship object missing');
  if (!state.world) throw new Error('Invalid game state: world object missing');
  if (!state.dialogue)
    throw new Error('Invalid game state: dialogue object missing');

  const extractor = EXTRACTOR_BY_EVENT[eventName];
  if (extractor) return extractor(state);
  return null; // Direct-data events (encounter, narrative, etc.)
}
