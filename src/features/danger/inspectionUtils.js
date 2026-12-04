import {
  ALPHA_CENTAURI_SYSTEM_ID,
  FACTION_CONFIG,
  INSPECTION_CONFIG,
  MISSION_CARGO_TYPES,
  RESTRICTED_GOODS_CONFIG,
  SOL_SYSTEM_ID,
} from '@game/constants.js';
import { standingChange } from '@game/utils/danger-utils.js';

import {
  formatStandingChange,
  previewStandingChange,
} from './dangerDisplayUtils.js';

/**
 * Check if a good is restricted in a specific zone.
 *
 * Matches the backend logic in DangerManager.countRestrictedGoods() by also
 * checking whether the cargo item is illegal mission cargo (has a missionId
 * and the good type is in MISSION_CARGO_TYPES.illegal).
 *
 * @param {string} goodType - Commodity type
 * @param {import('@game/state/game-state').DangerZone} dangerZone - Danger zone classification
 * @param {number} systemId - System ID
 * @param {{missionId?: string}} [cargoItem] - Full cargo item (optional, for mission cargo check)
 * @returns {boolean} Whether the good is restricted
 */
export function isGoodRestrictedInZone(
  goodType,
  dangerZone,
  systemId,
  cargoItem
) {
  // Check zone-based restrictions
  const zoneRestricted =
    RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[dangerZone]?.includes(goodType) ||
    false;

  // Check core system restrictions
  const coreSystemRestricted =
    (systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID) &&
    RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED.includes(goodType);

  // Check illegal mission cargo
  const illegalMissionCargo = Boolean(
    cargoItem?.missionId && MISSION_CARGO_TYPES.illegal.includes(goodType)
  );

  return zoneRestricted || coreSystemRestricted || illegalMissionCargo;
}

/**
 * Calculate inspection analysis including restricted goods and discovery chances.
 *
 * @param {import('@game/state/game-state').CargoStack[]} cargo - Current regular cargo
 * @param {number} currentSystem - Current system ID
 * @param {import('@game/state/game-state').DangerZone} dangerZone - Danger zone from DangerManager.getDangerZone()
 * @param {number} [discoveryMultiplier] - The ship's hiddenCargoDiscovery effect
 * @returns Analysis of the inspection situation
 */
export function calculateInspectionAnalysis(
  cargo = [],
  currentSystem = 0,
  dangerZone = 'contested',
  discoveryMultiplier = 1
) {
  // Find restricted items in regular cargo, passing the full cargo item
  // so illegal mission cargo is detected
  const restrictedItems = cargo
    .filter((item) =>
      isGoodRestrictedInZone(item.good, dangerZone, currentSystem, item)
    )
    .map((item) => item.good);

  // Calculate security level and hidden cargo discovery chance
  let securityMultiplier;
  if (
    currentSystem === SOL_SYSTEM_ID ||
    currentSystem === ALPHA_CENTAURI_SYSTEM_ID
  ) {
    securityMultiplier = INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core;
  } else {
    // Use zone-based multiplier
    securityMultiplier =
      INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS[dangerZone];
  }

  const hiddenCargoDiscoveryChance =
    INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE *
    securityMultiplier *
    discoveryMultiplier;

  return {
    restrictedItems,
    hiddenCargoDiscoveryChance,
    securityLevel: securityMultiplier,
    dangerZone,
  };
}

/**
 * The reputation lines of the Cooperate option. The game adds cooperation,
 * the restricted-goods penalty and the hidden-cargo penalty together before
 * stopping at the bounds, so each line shows what it adds to the lines above
 * it, and the lines sum to what actually happens.
 *
 * @param {number} authorities - Authority standing now
 * @param {number} outlaws - Outlaw standing now
 * @param {boolean} hasRestricted - Whether restricted goods will be found
 * @returns {{cooperation: string, restricted: string, hiddenAuthority: string, hiddenOutlaw: string}}
 */
export function cooperateRepPreview(authorities, outlaws, hasRestricted) {
  const { COOPERATE, REPUTATION_PENALTIES } = INSPECTION_CONFIG;
  const gain = COOPERATE.AUTHORITY_REP_GAIN;
  const fined =
    gain + (hasRestricted ? REPUTATION_PENALTIES.RESTRICTED_GOODS : 0);
  const afterGain = standingChange(authorities, gain, FACTION_CONFIG);
  const afterFine = standingChange(authorities, fined, FACTION_CONFIG);
  const afterHidden = standingChange(
    authorities,
    fined + REPUTATION_PENALTIES.HIDDEN_CARGO,
    FACTION_CONFIG
  );
  return {
    cooperation: previewStandingChange(authorities, gain, FACTION_CONFIG),
    restricted: formatStandingChange(afterFine - afterGain),
    hiddenAuthority: formatStandingChange(afterHidden - afterFine),
    hiddenOutlaw: previewStandingChange(
      outlaws,
      REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS,
      FACTION_CONFIG
    ),
  };
}
