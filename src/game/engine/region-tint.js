/**
 * @fileoverview Colours for the star map's Regions view. The Outer Reach has
 * no tint: with the stars in no region, which have none either, it reads as
 * "the rest".
 */

import * as THREE from 'three';

import { REGION_IDS } from '@game/data/region-data.js';
import { VISUAL_CONFIG } from '@game/render-config.js';
import { getRegion } from '@game/utils/regions.js';

/** @typedef {import('@game/state/game-state').RegionId} RegionId */
/** @typedef {{ id: number, primary?: number }} RegionStar */

/**
 * @param {RegionStar} star
 * @returns {number | undefined}
 */
export function regionTint(star) {
  const region = getRegion(star);
  return region && VISUAL_CONFIG.regionTints[region];
}

/**
 * @param {RegionStar} a
 * @param {RegionStar} b
 * @returns {number | undefined} undefined when the lane crosses regions or has
 *   an untinted end
 */
export function laneTint(a, b) {
  return getRegion(a) === getRegion(b) ? regionTint(a) : undefined;
}

/** @returns {{ region: RegionId, css: string | null }[]} css is null for an untinted region */
export function regionLegend() {
  return REGION_IDS.map((region) => {
    const tint = VISUAL_CONFIG.regionTints[region];
    return {
      region,
      css:
        tint === undefined ? null : `#${new THREE.Color(tint).getHexString()}`,
    };
  });
}
