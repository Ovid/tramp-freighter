/**
 * @fileoverview Whether the player wants 3D stations, stored apart from the
 * save because it depends on the device. The shell imports this, so it must
 * never import the renderer.
 */

const STORAGE_KEY = 'trampFreighterStations3d';
const ON = 'true';

function readStored() {
  try {
    return globalThis.localStorage?.getItem(STORAGE_KEY) === ON;
  } catch {
    // Disabled storage means the default
    return false;
  }
}

let current = readStored();
/** @type {Set<() => void>} */
const listeners = new Set();

/** @param {boolean} next */
function apply(next) {
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

export function getStations3d() {
  return current;
}

/**
 * Applies the choice, and stores it for the next visit.
 * @param {boolean} on
 */
export function setStations3d(on) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, String(on));
  } catch {
    // Full or disabled storage only costs remembering the choice next visit
  }
  apply(on);
}

// Fires only for other tabs; a null key means that everything was cleared
globalThis.addEventListener?.('storage', ({ key }) => {
  if (key === STORAGE_KEY || key === null) apply(readStored());
});

/** @param {() => void} listener @returns {() => void} */
export function subscribeStations3d(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
