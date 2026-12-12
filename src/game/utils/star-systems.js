import { STAR_KINDS } from '@game/render-config.js';

/** @typedef {import('@game/state/game-state').StarSystem} StarSystem */

// Looked up by spectral class letter; an unknown one is just a star
/** @type {Record<string, string|undefined>} */
const KINDS = STAR_KINDS;

/** @param {StarSystem} star */
export function isCompanion(star) {
  return star.primary !== undefined;
}

/**
 * @param {StarSystem[]} starData
 * @param {number} id - The primary's id
 */
export function getCompanions(starData, id) {
  return starData.filter((s) => s.primary === id);
}

/**
 * @param {string|undefined} type - Spectral type
 * @returns {string}
 */
export function starKind(type) {
  if (type === undefined) return 'star';
  return KINDS[type.charAt(0).toUpperCase()] ?? 'star';
}
