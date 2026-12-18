import {
  ALPHA_CENTAURI_SYSTEM_ID,
  COMBAT_CONFIG,
  FACTION_CONFIG,
  INSPECTION_CONFIG,
  INSPECTION_SEVERITY_CONFIG,
  KARMA_CONFIG,
  MISSION_CARGO_TYPES,
  PIRATE_CREDIT_DEMAND_CONFIG,
  RESTRICTED_GOODS_CONFIG,
  SOL_SYSTEM_ID,
  THREAT_ESCALATION,
  THREAT_ESCALATION_DEFAULT,
  THREAT_LEVEL_CONFIG,
} from '@game/constants.js';
import { cargoValue } from '@game/utils/cargo-space.js';
import { formatCredits } from '@game/utils/string-utils.js';

/** @typedef {import('@game/state/game-state').DangerZone} DangerZone */

/**
 * Returns whether `systemId` is Sol or Alpha Centauri, the core systems with
 * their own restricted goods and the tightest security.
 *
 * @param {number} systemId
 * @returns {boolean}
 */
export function isCoreSystem(systemId) {
  return systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID;
}

/**
 * Returns whether `good` is one of the illegal job cargo types. The good is
 * the only record of a job's legality, so every check goes through here.
 *
 * @param {string} good
 * @returns {boolean}
 */
export function isIllegalMissionGood(good) {
  return MISSION_CARGO_TYPES.illegal.includes(good);
}

/**
 * Returns whether a stack is a job's illegal cargo, which customs seize in
 * every zone.
 *
 * @param {{good: string, missionId?: string}} stack
 * @returns {boolean}
 */
export function isIllegalMissionCargo(stack) {
  return Boolean(stack.missionId && isIllegalMissionGood(stack.good));
}

/**
 * Returns whether trading `good` is restricted in `zone` at `systemId`. Says
 * nothing about mission cargo; see isRestrictedStack.
 *
 * @param {string} good
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {boolean}
 */
export function isRestrictedGood(good, zone, systemId) {
  return (
    (RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone]?.includes(good) ??
      false) ||
    (systemId !== undefined &&
      isCoreSystem(systemId) &&
      RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED.includes(good))
  );
}

/**
 * Returns whether customs would seize this stack in `zone` at `systemId`.
 *
 * @param {{good: string, missionId?: string}} stack
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {boolean}
 */
export function isRestrictedStack(stack, zone, systemId) {
  return (
    isIllegalMissionCargo(stack) || isRestrictedGood(stack.good, zone, systemId)
  );
}

/**
 * Returns the goods in `cargo` that customs would seize in `zone` at
 * `systemId`, each once however many stacks it fills.
 *
 * @param {{good: string, missionId?: string}[]} cargo
 * @param {DangerZone} zone
 * @param {number} [systemId] - Omitted, no core-system restriction applies
 * @returns {string[]} Good ids, in cargo order
 */
export function restrictedGoods(cargo, zone, systemId) {
  return [
    ...new Set(
      cargo
        .filter((stack) => isRestrictedStack(stack, zone, systemId))
        .map((stack) => stack.good)
    ),
  ];
}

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

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {import('@game/state/game-state').Mission} Mission */

// Unknown threat levels escalate from the default
/** @type {Record<string, import('@game/state/game-state').ThreatTier|undefined>} */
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
 * The faction standing each job's failure penalty would change, jobs taken
 * in order as failMission applies them: each starts from where the one
 * before left the standing, so a second penalty at a bound changes nothing.
 * Names that aren't factions are skipped, as failMission skips them.
 *
 * @param {readonly import('@game/state/game-state').Mission[]} jobs
 * @param {Readonly<Record<string, number>>|undefined} factions - Standings now
 * @returns {Record<string, number>[]} One entry per job
 */
export function failureFactionChanges(jobs, factions) {
  /** @type {Record<string, number>} */
  const standing = { ...factions };
  return jobs.map((job) => {
    /** @type {Record<string, number>} */
    const changes = {};
    for (const [faction, amount] of Object.entries(
      job.penalties?.failure?.faction ?? {}
    )) {
      if (!isFaction(faction)) continue;
      const change = standingChange(
        standing[faction] ?? 0,
        amount,
        FACTION_CONFIG
      );
      changes[faction] = change;
      standing[faction] = (standing[faction] ?? 0) + change;
    }
    return changes;
  });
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
 * The part of a credit cost the player can't cover. A cost takes what the
 * player has; the outcome puts a fine's unpaid rest onto the debt.
 *
 * @param {number} cost - Credits the cost asks for
 * @param {number} credits - Credits the player has
 * @returns {number}
 */
export function unpaidCredits(cost, credits) {
  return Math.max(0, cost - credits);
}

/**
 * The change a worn engine makes to the chance of outrunning pirates or
 * customs; 0 when the engine is sound.
 *
 * @param {number} engine - Engine condition, 0 to 100
 * @returns {number}
 */
export function enginePenalty(engine) {
  return engine < COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD
    ? COMBAT_CONFIG.ENGINE_PENALTY_VALUE
    : 0;
}

/**
 * The standing a Cooperate inspection changes, before the bounds: goodwill
 * for cooperating, plus each penalty for what customs found, added together.
 * The resolver applies it and the Inspection panel previews it.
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
 * Returns a copy of a pirate encounter one threat tier stronger. The tier
 * alone sets the combat odds. The original is not modified.
 *
 * @template {{threatLevel?: string}} E
 * @param {E} encounter - Pirate encounter with optional threatLevel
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

/**
 * Determine inspection severity based on game state.
 *
 * @param {{ship: {cargo: CargoStack[], hiddenCargo?: CargoStack[]}, player: {factions: import('@game/state/game-state').Factions}}} gameState
 * @param {DangerZone} zone - Zone of the system being inspected
 * @param {number} systemId - System being inspected
 * @returns {string} 'thorough' | 'routine'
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

/**
 * Returns whether `faction` is one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {faction is import('@game/state/game-state').Faction}
 */
export function isFaction(faction) {
  return FACTION_CONFIG.FACTIONS.some((f) => f === faction);
}

/**
 * Throws if `faction` is not one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {asserts faction is import('@game/state/game-state').Faction}
 */
export function assertFaction(faction) {
  if (!isFaction(faction)) {
    throw new Error(
      `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
    );
  }
}
