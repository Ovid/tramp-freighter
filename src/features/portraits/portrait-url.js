import {
  COMMODITY_TYPES,
  MISSION_CARGO_TYPES,
  THREAT_ESCALATION_DEFAULT,
} from '@game/constants.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';

const JOB_CARGO = new Set([
  ...MISSION_CARGO_TYPES.legal,
  ...MISSION_CARGO_TYPES.illegal,
  ...COLE_FAVOR_MISSIONS.flatMap((t) =>
    t.missionCargo ? [t.missionCargo.good] : []
  ),
]);

// BASE_URL, not '/', because VITE_BASE_PATH sub-path deploys serve public/
// under a prefix.
export function getPortraitUrl(category, key) {
  return `${import.meta.env.BASE_URL}portraits/${category}/${key}.webp`;
}

// A tierless pirate gets the tier escalation already treats it as, so every
// panel shows the same face
export function getPiratePortraitUrl(threatLevel) {
  return getPortraitUrl('pirate', threatLevel || THREAT_ESCALATION_DEFAULT);
}

/** The icon for a good or job cargo id, or null for an unknown one. */
export function getGoodIconUrl(good) {
  if (COMMODITY_TYPES.includes(good)) {
    return getPortraitUrl('icon', `commodity_${good}`);
  }
  if (JOB_CARGO.has(good)) return getPortraitUrl('icon', `cargo_${good}`);
  return null;
}
