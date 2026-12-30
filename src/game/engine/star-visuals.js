/**
 * @fileoverview The star map's colour and size for each spectral type, so that
 * a star looks like what it is. The class letters run from hottest to coolest,
 * O B A F G K M L T Y, with D for a white dwarf; the number after the letter
 * runs from 0 (hottest) to 9.
 */

import { Color } from 'three';

import {
  DEFAULT_SUBCLASS,
  SPIKED_CLASSES,
  STAR_SEQUENCE,
  STAR_SEQUENCE_END,
  STAR_VISUALS_FALLBACK,
  SUBCLASSES_PER_CLASS,
  WHITE_DWARF_VISUALS,
} from '@game/render-config.js';

// Turns off colour management, which would blend these colours differently
import './three-setup.js';

/**
 * Returns how a star looks on the map, blended by its number between its class
 * and the next. Throws if `type` is empty; an unknown class gets the fallback.
 *
 * @param {string} type - Spectral type, such as "G2", "M5.5", or "DA2"
 * @returns {{ color: string, radius: number, spikes: boolean }} `radius` is
 *   relative to Sol's, and `spikes` is whether the star is bright enough to
 *   throw diffraction spikes
 */
export function getStarVisuals(type) {
  if (!type || typeof type !== 'string') {
    throw new Error('Star type must be a non-empty string');
  }

  const mainClass = type.charAt(0).toUpperCase();
  // A white dwarf's digit is its temperature, not a place on the sequence
  if (mainClass === 'D') return WHITE_DWARF_VISUALS;

  const index = STAR_SEQUENCE.findIndex(({ cls }) => cls === mainClass);
  const from = STAR_SEQUENCE[index];
  if (!from) return STAR_VISUALS_FALLBACK;
  const to = STAR_SEQUENCE[index + 1] ?? STAR_SEQUENCE_END;

  const digits = /^\d(\.\d+)?/.exec(type.slice(1));
  const subclass = digits ? Number(digits[0]) : DEFAULT_SUBCLASS;
  const t = subclass / SUBCLASSES_PER_CLASS;

  return {
    color: `#${new Color(from.color).lerp(new Color(to.color), t).getHexString()}`,
    radius: from.radius + (to.radius - from.radius) * t,
    spikes: SPIKED_CLASSES.includes(mainClass),
  };
}
