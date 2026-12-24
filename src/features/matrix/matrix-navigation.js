/**
 * @fileoverview Where the visitor is in the code viewer, and how each move
 * changes that. Pure: the dialog shell owns the state.
 */

/** @typedef {'top' | 'region' | 'file' | 'source'} Level */

/**
 * @typedef {object} Place
 * @property {string | null} region - A region id
 * @property {string | null} file - A file's path
 * @property {boolean} source - Whether the file's source is showing
 * @property {string | null} left - The region or file just left by going up,
 *   which the sphere rings
 */

/**
 * @typedef {{type: 'open', region: string, file?: string}
 *   | {type: 'openSource'}
 *   | {type: 'up'}
 *   | {type: 'goTo', level: Level}} Move
 */

/**
 * The message key of a region's name or description.
 * @param {string} region
 * @param {'name' | 'about'} [part]
 */
export const regionKey = (region, part = 'name') =>
  /** @type {import('@i18n/index.js').MessageKey} */ (
    `matrix.region.${region}.${part}`
  );

/** @type {Place} */
export const TOP = { region: null, file: null, source: false, left: null };

/** @type {Record<Exclude<Level, 'top'>, Level>} */
const LEVEL_ABOVE = { region: 'top', file: 'region', source: 'file' };

/**
 * @param {Place} place
 * @returns {Level}
 */
export function levelOf(place) {
  if (place.source) return 'source';
  if (place.file) return 'file';
  return place.region ? 'region' : 'top';
}

/**
 * @param {Place} place
 * @param {Move} move
 * @returns {Place}
 */
export function navigate(place, move) {
  switch (move.type) {
    case 'open':
      return { ...TOP, region: move.region, file: move.file ?? null };
    case 'openSource':
      return { ...place, source: true, left: null };
    case 'up': {
      const level = levelOf(place);
      return level === 'top'
        ? place
        : navigate(place, { type: 'goTo', level: LEVEL_ABOVE[level] });
    }
    case 'goTo':
      if (move.level === 'top') return { ...TOP, left: place.region };
      if (move.level === 'region') {
        return { ...TOP, region: place.region, left: place.file };
      }
      return { ...place, source: move.level === 'source', left: null };
  }
}
