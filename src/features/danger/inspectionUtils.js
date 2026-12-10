import { FACTION_CONFIG, INSPECTION_CONFIG } from '@game/constants.js';
import {
  hiddenCargoDiscoveryChance,
  isRestrictedStack,
  securityMultiplier,
  standingChange,
} from '@game/utils/danger-utils.js';

import {
  formatStandingChange,
  previewStandingChange,
} from './dangerDisplayUtils.js';

/**
 * Returns the restricted goods in `cargo`, the hidden-cargo discovery chance
 * and the security multiplier for an inspection at `currentSystem`.
 *
 * @param {import('@game/state/game-state').CargoStack[]} cargo - Current regular cargo
 * @param {number} currentSystem - Current system ID
 * @param {import('@game/state/game-state').DangerZone} dangerZone - Danger zone from DangerManager.getDangerZone()
 * @param {number} [discoveryMultiplier] - The ship's hiddenCargoDiscovery effect
 */
export function calculateInspectionAnalysis(
  cargo = [],
  currentSystem = 0,
  dangerZone = 'contested',
  discoveryMultiplier = 1
) {
  return {
    restrictedItems: cargo
      .filter((item) => isRestrictedStack(item, dangerZone, currentSystem))
      .map((item) => item.good),
    hiddenCargoDiscoveryChance: hiddenCargoDiscoveryChance(
      dangerZone,
      currentSystem,
      discoveryMultiplier
    ),
    securityLevel: securityMultiplier(dangerZone, currentSystem),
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
