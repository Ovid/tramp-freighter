/**
 * @fileoverview What pirates want from a ship, and how strong a crew it draws.
 * The resolver and the panels that preview an encounter share these rules.
 */

import {
  PIRATE_CREDIT_DEMAND_CONFIG,
  THREAT_ESCALATION,
  THREAT_ESCALATION_DEFAULT,
  THREAT_LEVEL_CONFIG,
} from '@game/constants/danger.js';
import { cargoValue } from '@game/utils/cargo-space.js';
import { ceilCredits } from '@game/utils/credits.js';

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').Mission} Mission */

/**
 * The choice each of the pirate screen's own buttons is resolved as; any other
 * choice is resolved under its own name.
 */
export const PIRATE_CHOICE_ALIASES = Object.freeze({
  flee: 'evasive',
  surrender: 'accept_demand',
});

// Unknown threat levels escalate from the default
/** @type {Record<string, import('@game/state/game-state').ThreatTier|undefined>} */
const ESCALATION = THREAT_ESCALATION;

/**
 * The percent of each stack a crew demands.
 *
 * @param {{demandPercent?: number}} [encounter]
 * @returns {number}
 */
export function cargoDemandPercent(encounter) {
  return (
    encounter?.demandPercent ?? PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT
  );
}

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
  return cargoValue(cargo) + jobPay;
}

/**
 * Credits the pirates take after a won counter-proposal when the hold has no
 * trade cargo. Rounded up so the player never pays less than the discount.
 *
 * @returns {number}
 */
export function counterProposalCredits() {
  return ceilCredits(
    PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND *
      PIRATE_CREDIT_DEMAND_CONFIG.COUNTER_PROPOSAL_DISCOUNT
  );
}

/**
 * Whether hull damage alone makes the crew Strong: the hull is below
 * HULL_CRITICAL and the hold isn't worth a Strong or Dangerous crew. The
 * encounter screen names this cause, so the tier and the explanation come from
 * one rule.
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
 * The crew's strength, from what the hold is worth and the hull.
 * Outlaw reputation changes how often pirates come, not how strong they are.
 *
 * @param {{ship: {cargo: CargoStack[], hull: number}, missions: {active: Mission[]}}} gameState
 * @returns {import('@game/state/game-state').ThreatTier}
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
 * Returns a copy of a pirate encounter one threat tier stronger; Dangerous
 * stays Dangerous, and an encounter with no tier counts as
 * THREAT_ESCALATION_DEFAULT. The combat odds read nothing else from the
 * encounter.
 *
 * @template {{threatLevel?: string}} E
 * @param {E} encounter
 * @returns {E & {threatLevel: import('@game/state/game-state').ThreatTier}}
 */
export function escalateEncounter(encounter) {
  const current = encounter.threatLevel || THREAT_ESCALATION_DEFAULT;
  return {
    ...encounter,
    threatLevel:
      ESCALATION[current] ?? THREAT_ESCALATION[THREAT_ESCALATION_DEFAULT],
  };
}
