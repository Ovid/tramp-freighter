/**
 * @fileoverview Finds the region a star belongs to. The membership lists are
 * in data/region-data.js.
 */

import { REGION_IDS, REGION_MEMBERS } from '@game/data/region-data.js';

/** @typedef {import('@game/state/game-state').RegionId} RegionId */

/** @type {Map<number, RegionId>} */
const REGION_BY_STAR = new Map(
  REGION_IDS.flatMap((region) =>
    REGION_MEMBERS[region].map((id) => /** @type {const} */ ([id, region]))
  )
);

/**
 * A companion takes its primary's region. A star in no list has none: every
 * star that no lane path connects to Sol, except Delta Pavonis.
 * @param {{ id: number, primary?: number }} star
 * @returns {RegionId | undefined}
 */
export function getRegion(star) {
  return REGION_BY_STAR.get(star.primary ?? star.id);
}
