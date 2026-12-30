/**
 * @fileoverview Remembers that a 3D station is being drawn, so that the next
 * launch can tell when that took the whole tab down. No other code can run
 * then.
 */

// The browser lock has the same name
const MARKER = 'trampFreighterStations3dDrawing';

/** @type {(() => void) | null} */
let release = null;

function storeMarker() {
  try {
    localStorage.setItem(MARKER, String(true));
  } catch {
    // Without storage, a crash goes unnoticed
  }
}

/**
 * Two windows that each draw a station share the marker, and the one that
 * stops first removes it.
 * @param {StorageEvent} event
 */
function keepMarker({ key }) {
  if (key === MARKER) storeMarker();
}

/** Called before the renderer starts, and whenever drawing resumes. */
export function setMarker() {
  if (release) return;
  /** @type {Promise<void>} */
  const done = new Promise((resolve) => {
    release = resolve;
  });
  storeMarker();
  window.addEventListener('storage', keepMarker);
  // The browser gives this up when the window closes or crashes. Shared,
  // because two windows can each draw a station. Absent without HTTPS.
  navigator.locks
    ?.request(MARKER, { mode: 'shared' }, () => done)
    .catch(() => {});
}

function removeMarker() {
  try {
    localStorage.removeItem(MARKER);
  } catch {
    // Then it was never stored
  }
}

export function clearMarker() {
  if (!release) return;
  window.removeEventListener('storage', keepMarker);
  removeMarker();
  release();
  release = null;
}

async function findCrash() {
  try {
    if (localStorage.getItem(MARKER) === null) return false;
    const { held } = (await navigator.locks?.query()) ?? {};
    // Another window is drawing, and the marker is its own
    if (held?.some(({ name }) => name === MARKER)) return false;
  } catch {
    // Disabled storage has no marker to find
    return false;
  }
  removeMarker();
  return true;
}

// Before this window can leave a marker of its own
const crash = findCrash();

/** Whether the last launch crashed while it drew a 3D station. */
export const crashedLastTime = () => crash;
