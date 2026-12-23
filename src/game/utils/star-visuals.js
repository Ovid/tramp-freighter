/**
 * Star Visual Properties Utility
 *
 * Provides visual properties (color and radius) for stars based on their
 * spectral classification. This creates a realistic and visually diverse
 * starmap where star appearance reflects actual astronomical properties.
 *
 * Spectral classes represent stellar temperature and size:
 * - O, B, A: Hot, large, blue-white stars
 * - F, G: Medium temperature, yellow-white stars (like Sol)
 * - K, M: Cool, smaller, orange-red stars
 * - L, T, Y: Brown dwarfs (failed stars)
 * - D: White dwarfs (stellar remnants)
 *
 * The number after the class runs from 0 (hottest) to 9.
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

/**
 * Returns visual properties for a star based on its spectral type.
 *
 * @param {string} type - The spectral type string (e.g., "G2", "M5.5", "DA2")
 * @returns {{ color: string, radius: number, spikes: boolean }}
 *   - color: Hex color string (e.g., "#fff4e8")
 *   - radius: Relative size where 1.0 = Solar radius
 *   - spikes: Whether it is bright enough to throw diffraction spikes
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
