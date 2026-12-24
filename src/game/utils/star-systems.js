/** @fileoverview Companion stars, and what kind of star a spectral type is. */

import { t } from '@i18n/index.js';

/** @typedef {import('@game/state/game-state').StarSystem} StarSystem */

// Kind of star by spectral-class letter; an unknown one is just a star
/**
 * @type {Readonly<Record<string, string|undefined>>}
 * @internal
 */
export const STAR_KINDS = Object.freeze({
  O: 'mainSequence',
  B: 'mainSequence',
  A: 'mainSequence',
  F: 'mainSequence',
  G: 'mainSequence',
  K: 'mainSequence',
  M: 'redDwarf',
  D: 'whiteDwarf',
  L: 'brownDwarf',
  T: 'brownDwarf',
  Y: 'brownDwarf',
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
  const kind = type && STAR_KINDS[type.charAt(0).toUpperCase()];
  return t('game.nav.starKind', { kind: kind ?? 'star' });
}
