import {
  INSPECTION_SEVERITY_CONFIG,
  KARMA_CONFIG,
  NEGOTIATION_CONFIG,
  THREAT_ESCALATION,
  THREAT_ESCALATION_DEFAULT,
  THREAT_LEVEL_CONFIG,
} from '@game/constants.js';
import { cargoValue } from '@game/utils/cargo-space.js';

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

// Unknown threat levels escalate from the default
/** @type {Record<string, string|undefined>} */
const ESCALATION = THREAT_ESCALATION;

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
 * @param {{ship: {cargo: CargoStack[], hull: number}, player: {factions: Record<string, number>}}} gameState
 * @returns {string} 'dangerous' | 'strong' | 'moderate' | 'weak'
 */
export function determineThreatLevel(gameState) {
  const holdValue = cargoValue(gameState.ship.cargo);
  const hullCondition = gameState.ship.hull;
  const outlawRep = gameState.player.factions.outlaws;

  if (holdValue > THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS) return 'dangerous';
  if (holdValue > THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG) return 'strong';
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
 * @template {{threatLevel?: string}} E
 * @param {E} encounter - Pirate encounter with optional threatLevel
 * @returns {E & {threatLevel: string, strengthModifier: number}}
 */
export function escalateEncounter(encounter) {
  const current = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  return {
    ...encounter,
    threatLevel:
      ESCALATION[current] ?? THREAT_ESCALATION[THREAT_ESCALATION_DEFAULT],
    strengthModifier:
      NEGOTIATION_CONFIG.COUNTER_PROPOSAL.FAILURE_STRENGTH_INCREASE,
  };
}

/**
 * Determine inspection severity based on game state.
 *
 * @param {{ship: {cargo: CargoStack[], hiddenCargo?: CargoStack[]}, player: {factions: Record<string, number>}}} gameState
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
