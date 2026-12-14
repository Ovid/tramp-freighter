import { FACTION_CONFIG, INSPECTION_CONFIG } from '@game/constants.js';
import {
  bribeFailureCredits,
  hiddenCargoDiscoveryChance,
  isRestrictedStack,
  securityMultiplier,
  standingChange,
} from '@game/utils/danger-utils.js';
import { formatCredits } from '@game/utils/string-utils.js';

import {
  formatStandingChange,
  previewStandingChange,
} from './dangerDisplayUtils.js';

/**
 * Returns the restricted goods in `cargo` (each good once) and their total
 * units, the hidden-cargo discovery chance and the security multiplier for an
 * inspection at `currentSystem`.
 *
 * @param {import('@game/state/game-state').CargoStack[]} cargo - Current regular cargo
 * @param {number} currentSystem - Current system ID
 * @param {import('@game/state/game-state').DangerZone} dangerZone - Danger zone from DangerManager.getDangerZone()
 * @param {number} discoveryMultiplier - The ship's hiddenCargoDiscovery effect,
 *   required so the odds shown always match the ship the game rolls for
 */
export function calculateInspectionAnalysis(
  cargo = [],
  currentSystem = 0,
  dangerZone = 'contested',
  discoveryMultiplier
) {
  const restricted = cargo.filter((item) =>
    isRestrictedStack(item, dangerZone, currentSystem)
  );
  return {
    restrictedItems: [...new Set(restricted.map((item) => item.good))],
    restrictedUnits: restricted.reduce((sum, item) => sum + item.qty, 0),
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

/**
 * Credits each fine line would add to the debt, since the game takes what the
 * player has and puts the unpaid rest of a fine onto the debt. The Cooperate
 * fines add together like the reputation lines, so the hidden-cargo line
 * shows only what it adds to the restricted-goods line. A failed bribe is
 * followed by the inspection, so its line counts the restricted-goods fine
 * that inspection is sure to bring.
 *
 * @param {number} credits - Credits the player has now
 * @param {boolean} hasRestricted - Whether restricted goods will be found
 * @returns {{restricted: number, hidden: number, bribeFailure: number}}
 */
export function fineDebtPreview(credits, hasRestricted) {
  const { RESTRICTED_FINE, HIDDEN_FINE } = INSPECTION_CONFIG.COOPERATE;
  const unpaid = (/** @type {number} */ fine) => Math.max(0, fine - credits);
  const restrictedFine = hasRestricted ? RESTRICTED_FINE : 0;
  return {
    restricted: unpaid(restrictedFine),
    hidden: unpaid(restrictedFine + HIDDEN_FINE) - unpaid(restrictedFine),
    bribeFailure: unpaid(bribeFailureCredits() + restrictedFine),
  };
}

/**
 * The note a fine line carries when part of the fine goes onto the debt.
 *
 * @param {number} debt - Credits the fine adds to the debt
 * @returns {string}
 */
export function debtNote(debt) {
  return debt > 0 ? ` (${formatCredits(debt)} added to debt)` : '';
}
