/**
 * @fileoverview The customs rules, kept in one place so that starting an
 * inspection, resolving it, and previewing it in the panel all agree. What
 * counts as restricted is restricted-goods.js.
 */

import {
  INSPECTION_CONFIG,
  INSPECTION_SEVERITY_CONFIG,
} from '@game/constants/danger.js';
import {
  isCoreSystem,
  isRestrictedStack,
} from '@game/utils/restricted-goods.js';

/** @typedef {import('@game/state/game-state').DangerZone} DangerZone */
/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

/**
 * Returns the security multiplier for inspections at `systemId`: the core
 * value in a core system, otherwise the zone's.
 *
 * @param {DangerZone} zone
 * @param {number} systemId
 * @returns {number}
 */
export function securityMultiplier(zone, systemId) {
  return isCoreSystem(systemId)
    ? INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS.core
    : INSPECTION_CONFIG.SECURITY_LEVEL_MULTIPLIERS[zone];
}

/**
 * Returns the chance an inspection at `systemId` finds hidden cargo.
 *
 * @param {DangerZone} zone
 * @param {number} systemId
 * @param {number} discoveryMultiplier - The ship's hiddenCargoDiscovery effect
 * @returns {number}
 */
export function hiddenCargoDiscoveryChance(
  zone,
  systemId,
  discoveryMultiplier
) {
  return (
    INSPECTION_CONFIG.HIDDEN_CARGO_DISCOVERY_CHANCE *
    securityMultiplier(zone, systemId) *
    discoveryMultiplier
  );
}

/**
 * The standing a Cooperate inspection changes, before the bounds: goodwill
 * for cooperating, plus each penalty for what customs found, added together.
 *
 * @param {{cooperated: boolean, restrictedFound: boolean, hiddenFound: boolean}} found
 * @returns {{authorities: number, outlaws: number}}
 */
export function cooperateRepChange({
  cooperated,
  restrictedFound,
  hiddenFound,
}) {
  const { COOPERATE, REPUTATION_PENALTIES } = INSPECTION_CONFIG;
  return {
    authorities:
      (cooperated ? COOPERATE.AUTHORITY_REP_GAIN : 0) +
      (restrictedFound ? REPUTATION_PENALTIES.RESTRICTED_GOODS : 0) +
      (hiddenFound ? REPUTATION_PENALTIES.HIDDEN_CARGO : 0),
    outlaws: hiddenFound ? REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS : 0,
  };
}

/**
 * The fine for what an inspection found: one for restricted goods, one for
 * hidden cargo.
 *
 * @param {{restrictedFound: boolean, hiddenFound: boolean}} found
 * @returns {number}
 */
export function cooperateFine({ restrictedFound, hiddenFound }) {
  const { RESTRICTED_FINE, HIDDEN_FINE } = INSPECTION_CONFIG.COOPERATE;
  return (
    (restrictedFound ? RESTRICTED_FINE : 0) + (hiddenFound ? HIDDEN_FINE : 0)
  );
}

/**
 * Credits a failed escape from customs costs.
 *
 * @returns {number}
 */
export function fleeFailureCredits() {
  return INSPECTION_CONFIG.FLEE.FAILURE_FINE;
}

/**
 * Credits a failed bribe costs: the bribe itself plus the inspector's fine.
 *
 * @returns {number}
 */
export function bribeFailureCredits() {
  return (
    INSPECTION_CONFIG.BRIBE.COST +
    INSPECTION_CONFIG.BRIBE.FAILURE_ADDITIONAL_FINE
  );
}

/**
 * 'thorough' when restricted goods and hidden cargo are both aboard, or when
 * Authority standing is below AUTHORITY_REP_THOROUGH; otherwise 'routine'.
 *
 * @param {{ship: {cargo: CargoStack[], hiddenCargo?: CargoStack[]}, player: {factions: import('@game/state/game-state').Factions}}} gameState
 * @param {DangerZone} zone
 * @param {number} systemId
 * @returns {string}
 */
export function determineInspectionSeverity(gameState, zone, systemId) {
  const hasRestrictedGoods = gameState.ship.cargo.some((stack) =>
    isRestrictedStack(stack, zone, systemId)
  );
  const hasHiddenCargo =
    gameState.ship.hiddenCargo && gameState.ship.hiddenCargo.length > 0;
  const authorityRep = gameState.player.factions.authorities;

  if (hasRestrictedGoods && hasHiddenCargo) return 'thorough';
  if (authorityRep < INSPECTION_SEVERITY_CONFIG.AUTHORITY_REP_THOROUGH)
    return 'thorough';
  return 'routine';
}
