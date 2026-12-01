import { THREAT_ESCALATION_DEFAULT } from '@game/constants.js';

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
