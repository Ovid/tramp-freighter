import {
  INSPECTION_CONFIG,
  INSPECTION_SEVERITY_CONFIG,
  KARMA_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
  THREAT_ESCALATION,
  THREAT_ESCALATION_DEFAULT,
  THREAT_LEVEL_CONFIG,
} from '@game/constants.js';
import { cargoValue } from '@game/utils/cargo-space.js';
import { formatCredits } from '@game/utils/string-utils.js';

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').Mission} Mission */

// Unknown threat levels escalate from the default
/** @type {Record<string, string|undefined>} */
const ESCALATION = THREAT_ESCALATION;

/**
 * A hold's worth as pirates judge it. Job cargo carries no buy price, so it
 * counts at the job's pay instead, once per job however the cargo is split.
 * Net worth and the manifest keep using cargoValue.
 *
 * @param {CargoStack[]} cargo
 * @param {Mission[]} activeMissions
 * @returns {number}
 */
export function pirateCargoValue(cargo, activeMissions) {
  const jobIds = new Set(cargo.map((stack) => stack.missionId));
  const jobPay = activeMissions
    .filter((mission) => jobIds.has(mission.id))
    .reduce((sum, mission) => sum + (mission.rewards.credits ?? 0), 0);
  // Job stacks have buyPrice 0, so cargoValue already counts them as nothing
  return cargoValue(cargo) + jobPay;
}

/**
 * How far a bounded standing (karma or a faction's reputation) actually moves
 * when `amount` is applied, since it stops at its bounds.
 *
 * @param {number} current - Standing now
 * @param {number} amount - Requested change
 * @param {{MIN: number, MAX: number}} bounds - KARMA_CONFIG or FACTION_CONFIG
 * @returns {number}
 */
export function standingChange(current, amount, { MIN, MAX }) {
  return Math.max(MIN, Math.min(MAX, current + amount)) - current;
}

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
 * Credits the pirates take after a won counter-proposal when the hold has no
 * trade cargo. Rounded up so the player never pays less than the discount.
 *
 * @returns {number}
 */
export function counterProposalCredits() {
  return Math.ceil(
    PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND *
      PIRATE_CREDIT_DEMAND_CONFIG.COUNTER_PROPOSAL_DISCOUNT
  );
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
 * The range a pirate credit demand is drawn from, as the panels show it.
 *
 * @returns {string}
 */
export function creditDemandRangeText() {
  return `${formatCredits(PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND)}-${formatCredits(PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND)}`;
}

/**
 * Pirates go after a damaged ship: below HULL_CRITICAL the crew is Strong
 * unless the hold already makes it Strong or Dangerous. The encounter screen
 * names this cause, so the tier and the explanation come from one rule.
 *
 * @param {{ship: {cargo: CargoStack[], hull: number}, missions: {active: Mission[]}}} gameState
 * @returns {boolean}
 */
export function hullDrawsCrew(gameState) {
  return (
    gameState.ship.hull < THREAT_LEVEL_CONFIG.HULL_CRITICAL &&
    pirateCargoValue(gameState.ship.cargo, gameState.missions.active) <
      THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG
  );
}

/**
 * Determine pirate threat level from what the hold is worth and the hull.
 * Outlaw reputation changes how often pirates come, not how strong they are.
 *
 * @param {{ship: {cargo: CargoStack[], hull: number}, missions: {active: Mission[]}}} gameState
 * @returns {string} 'dangerous' | 'strong' | 'moderate' | 'weak'
 */
export function determineThreatLevel(gameState) {
  const holdValue = pirateCargoValue(
    gameState.ship.cargo,
    gameState.missions.active
  );

  // >= as calculatePirateEncounterChance does, so the tier and the
  // encounter multiplier change at the same value
  if (holdValue >= THREAT_LEVEL_CONFIG.CARGO_VALUE_DANGEROUS)
    return 'dangerous';
  if (holdValue >= THREAT_LEVEL_CONFIG.CARGO_VALUE_STRONG) return 'strong';
  if (hullDrawsCrew(gameState)) return 'strong';
  if (holdValue < THREAT_LEVEL_CONFIG.CARGO_VALUE_WEAK) return 'weak';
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
