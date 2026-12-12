/** @typedef {import('@game/state/game-state').StarSystem} StarSystem */

// Plain-English kind of star by spectral-class letter; an unknown one is just
// a star
/** @type {Readonly<Record<string, string|undefined>>} */
export const STAR_KINDS = Object.freeze({
  O: 'main-sequence star',
  B: 'main-sequence star',
  A: 'main-sequence star',
  F: 'main-sequence star',
  G: 'main-sequence star',
  K: 'main-sequence star',
  M: 'red dwarf',
  D: 'white dwarf',
  L: 'brown dwarf',
  T: 'brown dwarf',
  Y: 'brown dwarf',
});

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
  return STAR_KINDS[type.charAt(0).toUpperCase()] ?? 'star';
}
