/**
 * @fileoverview Works out what the inspection panel previews: the restricted
 * goods aboard, how cooperating would change reputation, and the debt each
 * choice could add. The panel works out the other reputation changes itself.
 */

import { FACTION_CONFIG, INSPECTION_CONFIG } from '@game/constants/danger.js';
import { unpaidCredits } from '@game/utils/credits.js';
import {
  bribeFailureCredits,
  cooperateRepChange,
  securityMultiplier,
} from '@game/utils/inspection-rules.js';
import { isRestrictedStack } from '@game/utils/restricted-goods.js';
import { standingChange } from '@game/utils/standing.js';

import {
  formatStandingChange,
  previewStandingChange,
} from './dangerDisplayUtils.js';

/**
 * Returns the restricted goods in `cargo` (each good once) and their total
 * units and the security multiplier for an inspection at `currentSystem`.
 *
 * @param {import('@game/state/game-state').CargoStack[]} cargo - Current regular cargo
 * @param {number} currentSystem - Current system ID
 * @param {import('@game/state/game-state').DangerZone} dangerZone - Danger zone from DangerManager.getDangerZone()
 */
export function calculateInspectionAnalysis(
  cargo = [],
  currentSystem = 0,
  dangerZone = 'contested'
) {
  const restricted = cargo.filter((item) =>
    isRestrictedStack(item, dangerZone, currentSystem)
  );
  return {
    restrictedItems: [...new Set(restricted.map((item) => item.good))],
    restrictedUnits: restricted.reduce((sum, item) => sum + item.qty, 0),
    securityLevel: securityMultiplier(dangerZone, currentSystem),
    dangerZone,
  };
}

/**
 * The reputation lines of the Cooperate option. Each line shows what its
 * finding adds to the lines above it once the bounds stop the total, so the
 * lines sum to what actually happens.
 *
 * @param {number} authorities - Authority standing now
 * @param {number} outlaws - Outlaw standing now
 * @param {boolean} hasRestricted - Whether restricted goods will be found
 * @returns {{cooperation: string, restricted: string, hiddenAuthority: string, hiddenOutlaw: string}}
 */
export function cooperateRepPreview(authorities, outlaws, hasRestricted) {
  const cooperation = cooperateRepChange({
    cooperated: true,
    restrictedFound: false,
    hiddenFound: false,
  });
  const fined = cooperateRepChange({
    cooperated: true,
    restrictedFound: hasRestricted,
    hiddenFound: false,
  });
  const hidden = cooperateRepChange({
    cooperated: true,
    restrictedFound: hasRestricted,
    hiddenFound: true,
  });
  const moved = (/** @type {number} */ amount) =>
    standingChange(authorities, amount, FACTION_CONFIG);
  return {
    cooperation: previewStandingChange(
      authorities,
      cooperation.authorities,
      FACTION_CONFIG
    ),
    restricted: formatStandingChange(
      moved(fined.authorities) - moved(cooperation.authorities)
    ),
    hiddenAuthority: formatStandingChange(
      moved(hidden.authorities) - moved(fined.authorities)
    ),
    hiddenOutlaw: previewStandingChange(
      outlaws,
      hidden.outlaws,
      FACTION_CONFIG
    ),
  };
}

/**
 * Credits each fine line would add to the debt, since the game takes what the
 * player has and puts the unpaid rest of a fine onto the debt. The Cooperate
 * fines add together like the reputation lines, so the hidden-cargo line
 * shows only what it adds to the restricted-goods line. A failed bribe or
 * escape is followed by the inspection, so its line counts the
 * restricted-goods fine that inspection is sure to bring.
 *
 * @param {number} credits - Credits the player has now
 * @param {boolean} hasRestricted - Whether restricted goods will be found
 * @returns {{restricted: number, hidden: number, bribeFailure: number, fleeFailure: number}}
 */
export function fineDebtPreview(credits, hasRestricted) {
  const { RESTRICTED_FINE, HIDDEN_FINE } = INSPECTION_CONFIG.COOPERATE;
  const unpaid = (/** @type {number} */ fine) => unpaidCredits(fine, credits);
  const restrictedFine = hasRestricted ? RESTRICTED_FINE : 0;
  return {
    restricted: unpaid(restrictedFine),
    hidden: unpaid(restrictedFine + HIDDEN_FINE) - unpaid(restrictedFine),
    bribeFailure: unpaid(bribeFailureCredits() + restrictedFine),
    fleeFailure: unpaid(INSPECTION_CONFIG.FLEE.FAILURE_FINE + restrictedFine),
  };
}
