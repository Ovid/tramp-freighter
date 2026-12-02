import {
  ALPHA_CENTAURI_SYSTEM_ID,
  INSPECTION_CONFIG,
  MISSION_CARGO_TYPES,
  RESTRICTED_GOODS_CONFIG,
  SOL_SYSTEM_ID,
} from '@game/constants.js';

/**
 * Check if a good is restricted in a specific zone.
 *
 * Matches the backend logic in DangerManager.countRestrictedGoods() by also
 * checking whether the cargo item is illegal mission cargo (has a missionId
 * and the good type is in MISSION_CARGO_TYPES.illegal).
 *
 * @param {string} goodType - Commodity type
 * @param {string} dangerZone - Danger zone classification
 * @param {number} systemId - System ID
 * @param {Object} [cargoItem] - Full cargo item (optional, for mission cargo check)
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
 * @param {Object} inspection - The inspection encounter
 * @param {Array} cargo - Current regular cargo
 * @param {Array} _hiddenCargo - Unused: the discovery chance does not depend on what is hidden
 * @param {number} currentSystem - Current system ID
 * @param {string} dangerZone - Danger zone from DangerManager.getDangerZone()
 * @param {number} [discoveryMultiplier] - The ship's hiddenCargoDiscovery effect
 * @returns {Object} Analysis of the inspection situation
 */
export function calculateInspectionAnalysis(
  inspection,
  cargo = [],
  _hiddenCargo = [],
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
