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
 * Size scaling includes a visibility boost for very small stars (white dwarfs,
 * brown dwarfs) to ensure they remain visible on the starmap despite their
 * actual tiny size.
 */

import {
  STAR_VISUALS_BY_CLASS,
  STAR_VISUALS_FALLBACK,
} from '@game/render-config.js';

/**
 * Returns visual properties for a star based on its spectral type.
 *
 * @param {string} type - The spectral type string (e.g., "G2", "M5.5", "DA2")
 * @returns {{ color: string, radius: number }}
 *   - color: Hex color string (e.g., "#fff4e8")
 *   - radius: Relative size where 1.0 = Solar radius
 */
export function getStarVisuals(type) {
  if (!type || typeof type !== 'string') {
    throw new Error('Star type must be a non-empty string');
  }

  const mainClass = type.charAt(0).toUpperCase();
  /** @type {Record<string, {color: string, radius: number}|undefined>} */
  const byClass = STAR_VISUALS_BY_CLASS;
  const { color, radius } = byClass[mainClass] ?? STAR_VISUALS_FALLBACK;
  return { color, radius };
}
