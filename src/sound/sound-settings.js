/**
 * @fileoverview The player's sound settings, stored apart from the save so
 * every game shares them.
 */

import { MAX_VOLUME, SOUND_DEFAULTS } from './recipes.js';

/** @typedef {'click'|'jump'|'docking'|'alert'|'background'} SoundSwitch */
/** @typedef {Record<SoundSwitch, boolean> & {volume: number}} SoundSettings */

const STORAGE_KEY = 'trampFreighterSound';

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Keeps each good field and gives a damaged one its default, so one bad field
 * in storage doesn't cost the rest.
 * @param {unknown} raw
 * @returns {Readonly<SoundSettings>}
 */
function normalise(raw) {
  /** @type {Record<string, unknown>} */
  const fields = isRecord(raw) ? raw : {};
  const pickSwitch = (/** @type {SoundSwitch} */ key) =>
    typeof fields[key] === 'boolean' ? fields[key] : SOUND_DEFAULTS[key];
  return Object.freeze({
    click: pickSwitch('click'),
    jump: pickSwitch('jump'),
    docking: pickSwitch('docking'),
    alert: pickSwitch('alert'),
    background: pickSwitch('background'),
    volume: pickVolume(fields.volume),
  });
}

/** @param {unknown} value @returns {number} */
function pickVolume(value) {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_VOLUME
    ? value
    : SOUND_DEFAULTS.volume;
}

/** @returns {Readonly<SoundSettings>} */
function readStored() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return normalise(raw == null ? null : JSON.parse(raw));
  } catch {
    // Unreadable storage (disabled, or not JSON) means the defaults
    return normalise(null);
  }
}

let current = readStored();
/** @type {Set<() => void>} */
const listeners = new Set();

/** @returns {Readonly<SoundSettings>} same object until a setting changes */
export function getSoundSettings() {
  return current;
}

/**
 * Applies the setting and stores it for the next visit.
 *
 * @param {SoundSwitch | 'volume'} key
 * @param {boolean | number} value - One the setting can't hold gives its default
 */
export function setSoundSetting(key, value) {
  const next = normalise({ ...current, [key]: value });
  if (next[key] === current[key]) return;
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Full or disabled storage only costs remembering the choice next visit
  }
  apply(next);
}

/** @param {Readonly<SoundSettings>} next */
function apply(next) {
  current = next;
  for (const listener of listeners) listener();
}

// Every save writes all the settings, so one made from a stale copy would undo
// another tab's change. Fires only for other tabs; a null key means cleared.
globalThis.addEventListener?.('storage', ({ key }) => {
  if (key === STORAGE_KEY || key === null) apply(readStored());
});

/** @param {() => void} listener @returns {() => void} */
export function subscribeSound(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
