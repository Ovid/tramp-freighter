import {
  INSPECTION_SEVERITY_CONFIG,
  KARMA_CONFIG,
  NEGOTIATION_CONFIG,
  THREAT_ESCALATION,
  THREAT_ESCALATION_DEFAULT,
  THREAT_LEVEL_CONFIG,
} from '@game/constants.js';

/**
 * Calculate karma modifier for success rates.
 * Karma provides a hidden +-5% modifier at extreme values.
 *
 * @param {number} karma - Current karma value (-100 to +100)
 * @returns {number} Modifier to add to success rate (-0.05 to +0.05)
 */
export function calculateKarmaModifier(karma) {
  return karma * KARMA_CONFIG.SUCCESS_RATE_SCALE;
}

/**
 * Determine pirate threat level based on game state.
 *
 * @param {Object} gameState - Game state with ship.cargo, ship.hull, player.factions.outlaws
 * @returns {string} 'dangerous' | 'strong' | 'moderate' | 'weak'
 */
export function determineThreatLevel(gameState) {
  const cargoValue = gameState.ship.cargo.reduce(
    (total, item) => total + item.qty * item.buyPrice,
    0
  );
  const hullCondition = gameState.ship.hull;
  const outlawRep = gameState.player.factions.outlaws;

  if (cargoValue > THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS)
    return 'dangerous';
  if (cargoValue > THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG) return 'strong';
  if (hullCondition < THREAT_LEVEL_CONFIG.HULL_CRITICAL) return 'strong';
  if (hullCondition < THREAT_LEVEL_CONFIG.HULL_WARNING) return 'moderate';
  if (outlawRep > THREAT_LEVEL_CONFIG.OUTLAW_REP_STRONG) return 'strong';
  if (outlawRep < -THREAT_LEVEL_CONFIG.OUTLAW_REP_WEAK) return 'weak';
  return 'moderate';
}

/**
 * Returns a copy of a pirate encounter one threat tier stronger, carrying the
 * failed-negotiation strength modifier. The original is not modified.
 *
 * @param {Object} encounter - Pirate encounter with optional threatLevel
 * @returns {Object}
 */
export function escalateEncounter(encounter) {
  const current = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  return {
    ...encounter,
    threatLevel:
      THREAT_ESCALATION[current] ??
      THREAT_ESCALATION[THREAT_ESCALATION_DEFAULT],
    strengthModifier:
      NEGOTIATION_CONFIG.OUTCOME_VALUES
        .COUNTER_PROPOSAL_FAILURE_STRENGTH_INCREASE,
  };
}

/**
 * Determine inspection severity based on game state.
 *
 * @param {Object} gameState - Game state with ship.cargo, ship.hiddenCargo, player.factions.authorities
 * @returns {string} 'thorough' | 'routine'
 */
export function determineInspectionSeverity(gameState) {
  const hasRestrictedGoods = gameState.ship.cargo.length > 0;
  const hasHiddenCargo =
    gameState.ship.hiddenCargo && gameState.ship.hiddenCargo.length > 0;
  const authorityRep = gameState.player.factions.authorities;

  if (hasRestrictedGoods && hasHiddenCargo) return 'thorough';
  if (authorityRep < INSPECTION_SEVERITY_CONFIG.AUTHORITY_REP_THOROUGH)
    return 'thorough';
  return 'routine';
}
