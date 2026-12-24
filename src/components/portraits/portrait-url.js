/**
 * @fileoverview Maps characters, scenes, and goods to the files in
 * public/portraits, so no component builds an art path itself.
 */

import { THREAT_ESCALATION_DEFAULT } from '@game/constants/danger.js';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';

/** @type {ReadonlySet<string>} */
const JOB_CARGO = new Set([
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
  ...COLE_FAVOR_MISSIONS.flatMap((t) =>
    t.missionCargo ? [t.missionCargo.good] : []
  ),
]);

// BASE_URL, not '/', because VITE_BASE_PATH sub-path deploys serve public/
// under a prefix.
/**
 * @param {string} category
 * @param {string} key
 */
export function getPortraitUrl(category, key) {
  return `${import.meta.env.BASE_URL}portraits/${category}/${key}.webp`;
}

/**
 * @param {string} art - A 'category/key' portrait path
 */
export function getArtUrl(art) {
  // The 'category/key' contract gives both parts
  const [category, key] = /** @type {[string, string]} */ (art.split('/'));
  return getPortraitUrl(category, key);
}

// A tierless pirate gets the tier escalation already treats it as, so every
// panel shows the same face
/** @param {string|undefined} threatLevel - Defaults to THREAT_ESCALATION_DEFAULT */
export function getPiratePortraitUrl(threatLevel) {
  return getPortraitUrl('pirate', threatLevel || THREAT_ESCALATION_DEFAULT);
}

/**
 * The icon for a good or job cargo id, or null for an unknown one.
 * @param {string} good
 */
export function getGoodIconUrl(good) {
  if (/** @type {readonly string[]} */ (COMMODITY_TYPES).includes(good)) {
    return getPortraitUrl('icon', `commodity_${good}`);
  }
  if (JOB_CARGO.has(good)) return getPortraitUrl('icon', `cargo_${good}`);
  return null;
}
