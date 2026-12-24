/**
 * @fileoverview The reading half of the Bridge Pattern: re-renders a component
 * when a game event changes the state it shows.
 */

import { useMemo, useSyncExternalStore } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';
import { readOnlyView } from '@game/state/read-only-view.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').GameState} GameState */

/** @typedef {import('@game/state/managers/event-system.js').EventPayloads} EventPayloads */

// Event names arrive as plain strings, and direct-data events have no entry
/** @type {Record<string, ((state: GameState) => unknown) | undefined>} */
const EXTRACTOR_BY_EVENT = EVENT_STATE_MAP;

/**
 * A mapped event's state slice, which exists once a game is loaded.
 *
 * @template {keyof typeof EVENT_STATE_MAP} K
 * @typedef {EventPayloads[K]} MappedEventValue
 */

/**
 * What useGameEvent(K) returns: the state slice for a mapped event, or null
 * before a game is loaded (the title screen); the payload, or null before the
 * first emit, for a direct one.
 *
 * @template {string} K
 * @typedef {K extends keyof EventPayloads ? EventPayloads[K] | null : unknown} EventValue
 */

/**
 * The event's current value, read-only (see EventValue). Re-renders the caller
 * only when an emit brings a value that is not Object.is-equal to the last, so a
 * changed slice must be emitted as a new object; useGameEvents re-renders on
 * every emit. Inside a game, use useInGameEvent for a mapped event.
 *
 * @template {string} K
 * @param {K} eventName
 * @returns {EventValue<K>}
 */
export function useGameEvent(eventName) {
  const game = useGame();
  const store = useMemo(
    () => createEventStore(game, eventName),
    [game, eventName]
  );
  // tsc cannot check a value against a conditional type, so EventValue is
  // asserted, not inferred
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
 * @returns {MappedEventValue<K>}
 * @throws {Error} If no game is loaded, since rendering then is a sequencing bug
 */
export function useInGameEvent(eventName) {
  const game = useGame();
  game.assertGameLoaded();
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
 * One event's value as a store for useSyncExternalStore: a copy of state until
 * the first event, then each event's payload.
 *
 * Subscribing re-reads state, because an event emitted between render and
 * subscription is gone. The re-read compares shallowly so an unchanged value
 * causes no re-render, which means it misses a change made only deeper than
 * the top level.
 *
 * @param {GameCoordinator} game
 * @param {string} eventName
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
 * An event's current value as a read-only top-level copy. The copy never
 * changes under a render, and a write to it throws, as it does on every
 * emitted payload.
 *
 * @param {GameCoordinator} game
 * @param {string} eventName
 * @returns {unknown}
 */
function readCurrent(game, eventName) {
  const value = extractStateForEvent(eventName, game.getState());
  if (Array.isArray(value)) return readOnlyView([...value]);
  if (value !== null && typeof value === 'object') {
    return readOnlyView({ ...value });
  }
  return value;
}

/**
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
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
 * The part of `state` the event stands for, or null before a game is loaded
 * and for a direct-data event.
 *
 * @param {string} eventName
 * @param {GameState|null} state
 * @returns {unknown}
 * @throws {Error} If a loaded state lacks one of its sections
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
  return null;
}
