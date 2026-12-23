/**
 * @fileoverview Prices, checks, and carries out repairs, including the
 * emergency ones for a captain who can't pay.
 */

import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { ceilCredits } from '@game/utils/credits.js';
import { tierName } from '@game/utils/npc-text.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} RepairCapabilities
 *
 * @property {() => import('@game/state/game-state').ShipCondition} getShipCondition
 *   Returns: { hull, engine, lifeSupport }
 * @property {function(): number} getCredits
 * @property {function(): number} getDaysElapsed
 * @property {function(string): void} recordFreeRepair
 *   Dates the NPC's free repair and interaction today (NPCManager).
 * @property {function(string): number} getNPCRep
 *   Returns stored rep, or the NPC's initialRep, without creating a record.
 *   Safe during render (canGetFreeRepair).
 * @property {(npcId: string) => import('@game/state/game-state').NPCState|null} getStoredNPCState
 *   Returns state.npcs[npcId], or null, without creating a record.
 * @property {(npcId: string) => import('@game/state/game-state').NPCDefinition} validateAndGetNPCData
 *   Returns NPC static data (from ALL_NPCS)
 * @property {(rep: number) => import('@game/state/game-state').ReputationTier} getRepTier
 *   Returns reputation tier object for given rep value
 * @property {(npcId: string) => import('@game/utils/refusal.js').RefusalReason|null} notHereReason
 *   Why the NPC can't help because they are elsewhere, or null when present
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(number): void} updateCredits
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(number): void} advanceTime
 *   For emergency patch time penalty
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 *   The patch moves time outside the outcome path, so it drops for delay itself
 * @property {function(): void} markDirty
 */

/**
 * Events that change what the repair costs and checks read: ship condition,
 * credits, NPC records, location (who is here) and the day (one free repair
 * a day). A new read there needs its event here, or the repair panel goes
 * stale.
 */
export const REPAIR_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  EVENT_NAMES.TIME_CHANGED,
]);

/** @typedef {import('@game/state/game-state').ShipSystem} ShipSystem */

/**
 * Returns the whole points donors must give to lift a system at
 * `targetCondition` to the emergency patch target, rounded up.
 *
 * @param {number} targetCondition - Condition of the system being patched
 * @returns {number}
 */
function requiredDonation(targetCondition) {
  return Math.ceil(
    (REPAIR_CONFIG.EMERGENCY_PATCH_TARGET - targetCondition) *
      REPAIR_CONFIG.CANNIBALIZE_WASTE_MULTIPLIER
  );
}

/**
 * Returns the most whole points a donor at `donorCondition` can give without
 * falling below the donor floor.
 *
 * @param {number} donorCondition - Condition of the donor system
 * @returns {number}
 */
function maxDonation(donorCondition) {
  return Math.max(
    0,
    Math.floor(donorCondition - REPAIR_CONFIG.CANNIBALIZE_DONOR_MIN)
  );
}

/**
 * RepairManager - Manages ship repair operations
 *
 * Handles all repair-related operations including:
 * - Repair cost calculations
 * - Repair transaction validation and execution
 * - NPC free repair benefits system
 *
 * @extends {BaseManager<RepairCapabilities>}
 */
export class RepairManager extends BaseManager {
  /**
   * Discount from the best repair NPC here. Looked up rather than taken from
   * the caller, so no caller can name its own price.
   *
   * @returns {number} Fraction (0-1)
   */
  #discount() {
    return this.capabilities.getBestServiceDiscount('repair').discount;
  }

  /**
   * Calculate repair cost for a ship system
   *
   * Cost is ₡50 per 1% restored, rounded up. If system is already at maximum
   * condition, cost is 0.
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @param {number} currentCondition - Current condition percentage
   * @returns {number} Cost in credits (ceiled integer)
   */
  getRepairCost(systemType, amount, currentCondition) {
    // If already at max, no cost
    if (currentCondition >= SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return 0;
    }

    // Calculate cost at ₡50 per 1%
    const baseCost = amount * REPAIR_CONFIG.COST_PER_PERCENT;
    return ceilCredits(baseCost * (1 - this.#discount()));
  }

  /**
   * Returns whether repairShipSystem would accept these arguments, and why not.
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRepair(systemType, amount) {
    if (!REPAIR_CONFIG.SYSTEMS.includes(systemType)) {
      return { valid: false, ...refusal('game.ship.repair.invalidSystem') };
    }

    const currentCondition = this.capabilities.getShipCondition()[systemType];
    const credits = this.capabilities.getCredits();
    const cost = this.getRepairCost(systemType, amount, currentCondition);

    // Validation order matters for user experience:
    // 1. Check for positive amount (basic input validation)
    // 2. Check if system already at max (no repair needed)
    // 3. Check credits (player can fix by earning money)
    // 4. Check if would exceed max (player can fix by reducing amount)

    // Fractional amounts are fine (conditions are fractional), but NaN
    // passes every comparison below
    if (!Number.isFinite(amount) || amount <= 0) {
      return { valid: false, ...refusal('game.ship.repair.notPositive') };
    }

    if (currentCondition >= SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return { valid: false, ...refusal('game.ship.repair.atMax') };
    }

    if (cost > credits) {
      return {
        valid: false,
        ...refusal('game.ship.repair.insufficientCredits'),
      };
    }

    if (currentCondition + amount > SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return {
        valid: false,
        ...refusal('game.ship.repair.exceedsMax'),
      };
    }

    return { valid: true, reason: null };
  }

  /**
   * Execute repair transaction for a ship system
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @returns {{ success: boolean, reason: string|null }}
   */
  repairShipSystem(systemType, amount) {
    const validation = this.validateRepair(systemType, amount);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const condition = this.capabilities.getShipCondition();
    const currentCondition = condition[systemType];
    const credits = this.capabilities.getCredits();
    const cost = this.getRepairCost(systemType, amount, currentCondition);

    this.capabilities.updateCredits(credits - cost);

    const newConditions = { ...condition };
    newConditions[systemType] = currentCondition + amount;

    this.capabilities.updateShipCondition(
      newConditions.hull,
      newConditions.engine,
      newConditions.lifeSupport
    );

    this.capabilities.markDirty();
    return { success: true, reason: null };
  }

  /**
   * Cost of restoring every system to maximum, charged as one purchase
   *
   * Rounded up once over the combined total, so the price shown for Repair
   * All is exactly what repairAll() charges.
   *
   * @returns {number} Cost in credits (ceiled integer)
   */
  getRepairAllCost() {
    const condition = this.capabilities.getShipCondition();
    const totalAmount = REPAIR_CONFIG.SYSTEMS.reduce(
      (sum, sys) =>
        sum + Math.max(0, SHIP_CONFIG.CONDITION_BOUNDS.MAX - condition[sys]),
      0
    );
    return Math.ceil(
      totalAmount * REPAIR_CONFIG.COST_PER_PERCENT * (1 - this.#discount())
    );
  }

  /**
   * Returns whether repairAll would succeed, and why not.
   *
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRepairAll() {
    const cost = this.getRepairAllCost();
    if (cost === 0) {
      return {
        valid: false,
        ...refusal('game.ship.repair.allAtMax'),
      };
    }
    if (this.capabilities.getCredits() < cost) {
      return {
        valid: false,
        ...refusal('game.ship.repair.insufficientCreditsAll'),
      };
    }
    return { valid: true, reason: null };
  }

  /**
   * Restore every system to maximum in a single charge
   *
   * @returns {{ success: boolean, reason: string | null }}
   */
  repairAll() {
    const validation = this.validateRepairAll();
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const cost = this.getRepairAllCost();
    const credits = this.capabilities.getCredits();
    const max = SHIP_CONFIG.CONDITION_BOUNDS.MAX;
    this.capabilities.updateCredits(credits - cost);
    this.capabilities.updateShipCondition(max, max, max);
    this.capabilities.markDirty();
    return { success: true, reason: null };
  }

  /**
   * Whether the player can pay for a standard repair that lifts a system to
   * the emergency patch target. Emergency patches exist only for players who
   * cannot.
   *
   * Prices the cheapest repair the panel actually sells (a fixed step or
   * Full), not the exact points needed. Pricing the exact points would call a
   * player solvent when every button is out of reach.
   *
   * @param {ShipSystem} systemType
   * @returns {boolean}
   */
  canAffordStandardRepair(systemType) {
    const currentCondition = this.capabilities.getShipCondition()[systemType];
    const needed = REPAIR_CONFIG.EMERGENCY_PATCH_TARGET - currentCondition;
    if (needed <= 0) return true;

    const full = SHIP_CONFIG.CONDITION_BOUNDS.MAX - currentCondition;
    const cheapest = Math.min(
      ...REPAIR_CONFIG.REPAIR_AMOUNTS.map((step) =>
        step === 'full' ? full : Number(step)
      ).filter((amount) => amount >= needed && amount <= full)
    );
    return (
      this.capabilities.getCredits() >=
      this.getRepairCost(systemType, cheapest, currentCondition)
    );
  }

  /**
   * Returns whether applyEmergencyPatch would accept `systemType`, and why not.
   *
   * @param {ShipSystem} systemType
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateEmergencyPatch(systemType) {
    if (!REPAIR_CONFIG.SYSTEMS.includes(systemType)) {
      return { valid: false, ...refusal('game.ship.repair.invalidSystem') };
    }

    if (
      this.capabilities.getShipCondition()[systemType] >
      REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD
    ) {
      return {
        valid: false,
        ...refusal('game.ship.repair.notCritical', { system: systemType }),
      };
    }

    if (this.canAffordStandardRepair(systemType)) {
      return { valid: false, ...refusal('game.ship.repair.canAffordStandard') };
    }

    return { valid: true, reason: null };
  }

  /**
   * Apply emergency patch to a critically damaged system
   *
   * Available only when the system is at or below the critical threshold and
   * the player cannot afford standard repair. Sets the system to exactly
   * EMERGENCY_PATCH_TARGET and advances time as a penalty.
   *
   * @param {ShipSystem} systemType
   * @returns {{ success: boolean, reason: string | null }}
   */
  applyEmergencyPatch(systemType) {
    const validation = this.validateEmergencyPatch(systemType);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const newConditions = {
      ...this.capabilities.getShipCondition(),
      [systemType]: REPAIR_CONFIG.EMERGENCY_PATCH_TARGET,
    };

    this.capabilities.updateShipCondition(
      newConditions.hull,
      newConditions.engine,
      newConditions.lifeSupport
    );

    this.capabilities.advanceTime(
      this.capabilities.getDaysElapsed() +
        REPAIR_CONFIG.EMERGENCY_PATCH_DAYS_PENALTY
    );
    this.capabilities.updatePassengerSatisfaction('delay');

    this.capabilities.markDirty();
    return { success: true, reason: null };
  }

  /**
   * Returns how much donors must give to patch `targetType`, and the most each
   * healthy donor can give, both in whole percentage points.
   *
   * Returns null when `targetType` is not critical, or when its donors
   * together cannot cover the requirement.
   *
   * @param {ShipSystem} targetType
   * @returns {{required: number, donors: Array<{system: ShipSystem, max: number}>}|null}
   */
  getCannibalizePlan(targetType) {
    const condition = this.capabilities.getShipCondition();
    if (
      !REPAIR_CONFIG.SYSTEMS.includes(targetType) ||
      condition[targetType] > REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD
    ) {
      return null;
    }

    const required = requiredDonation(condition[targetType]);
    const donors = REPAIR_CONFIG.SYSTEMS.filter(
      (system) =>
        system !== targetType &&
        condition[system] > REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD
    ).map((system) => ({ system, max: maxDonation(condition[system]) }));
    const available = donors.reduce((sum, donor) => sum + donor.max, 0);

    return available < required ? null : { required, donors };
  }

  /**
   * Returns whether cannibalizeSystem would accept these donations, and why
   * not.
   *
   * @param {ShipSystem} targetType
   * @param {Array<{system: ShipSystem, amount: number}>} donations - At most one per system
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateCannibalize(targetType, donations) {
    if (!REPAIR_CONFIG.SYSTEMS.includes(targetType)) {
      return { valid: false, ...refusal('game.ship.repair.invalidSystem') };
    }

    const condition = this.capabilities.getShipCondition();
    const currentTargetCondition = condition[targetType];

    if (currentTargetCondition > REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
      return {
        valid: false,
        ...refusal('game.ship.repair.notCritical', { system: targetType }),
      };
    }

    const donorSystems = new Set(donations.map((d) => d.system));
    // Each donation is checked against the donor's condition alone, so a
    // repeated donor could take it below the floor
    if (donorSystems.size < donations.length) {
      return { valid: false, ...refusal('game.ship.repair.donateOnce') };
    }

    for (const donation of donations) {
      if (!REPAIR_CONFIG.SYSTEMS.includes(donation.system)) {
        return { valid: false, ...refusal('game.ship.repair.invalidDonor') };
      }

      if (donation.system === targetType) {
        return {
          valid: false,
          ...refusal('game.ship.repair.donateToItself', {
            system: donation.system,
          }),
        };
      }

      if (!Number.isFinite(donation.amount) || donation.amount <= 0) {
        return {
          valid: false,
          ...refusal('game.ship.repair.donationNotPositive'),
        };
      }

      const donorCondition = condition[donation.system];

      if (donorCondition <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
        return {
          valid: false,
          ...refusal('game.ship.repair.donorCritical', {
            system: donation.system,
          }),
        };
      }

      if (donation.amount > maxDonation(donorCondition)) {
        return {
          valid: false,
          ...refusal('game.ship.repair.donorBelowMin', {
            system: donation.system,
          }),
        };
      }
    }

    const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
    const required = requiredDonation(currentTargetCondition);

    if (totalDonated < required) {
      return {
        valid: false,
        ...refusal('game.ship.repair.donationShort', {
          donated: totalDonated,
          required,
        }),
      };
    }

    return { valid: true, reason: null };
  }

  /**
   * Cannibalize healthy systems to patch a critically damaged one
   *
   * Sacrifices condition from donor systems to bring a critical system to
   * EMERGENCY_PATCH_TARGET. A 1.5x waste multiplier means donors lose more
   * than the target gains, reflecting improvised field repairs.
   *
   * @param {ShipSystem} targetType - Must be at or below 20%
   * @param {Array<{system: ShipSystem, amount: number}>} donations - systems and amounts to take from each
   * @returns {{ success: boolean, reason: string | null }}
   */
  cannibalizeSystem(targetType, donations) {
    const validation = this.validateCannibalize(targetType, donations);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const newConditions = {
      ...this.capabilities.getShipCondition(),
      [targetType]: REPAIR_CONFIG.EMERGENCY_PATCH_TARGET,
    };

    for (const donation of donations) {
      newConditions[donation.system] -= donation.amount;
    }

    this.capabilities.updateShipCondition(
      newConditions.hull,
      newConditions.engine,
      newConditions.lifeSupport
    );

    this.capabilities.markDirty();
    return { success: true, reason: null };
  }

  /**
   * Check if NPC can provide free repair
   *
   * Checks that the NPC is at the player's station, that their reputation
   * tier is Trusted or Family, and that the
   * once-per-visit limitation is satisfied (lastFreeRepairDay is not current day).
   * Returns availability status and tier-based repair limits.
   *
   * @param {string} npcId - NPC identifier
   * @returns {{ available: boolean, maxHullPercent: number, tier: 'family' | 'trusted' | null, reason: string | null }}
   *   tier names the tier that grants the repair, null when none is available
   */
  canGetFreeRepair(npcId) {
    // Validate NPC ID
    this.capabilities.validateAndGetNPCData(npcId);

    const notHere = this.capabilities.notHereReason(npcId);
    if (notHere) {
      return {
        available: false,
        maxHullPercent: 0,
        tier: null,
        ...notHere,
      };
    }

    // RepairPanel calls this during render, so read rep without creating a record
    const rep = this.capabilities.getNPCRep(npcId);

    // Check reputation tier is Trusted or Family
    const repTier = this.capabilities.getRepTier(rep);
    const isTrusted =
      rep >= REPUTATION_BOUNDS.TRUSTED_MIN &&
      rep <= REPUTATION_BOUNDS.TRUSTED_MAX;
    const isFamily = rep >= REPUTATION_BOUNDS.FAMILY_MIN;

    if (!isTrusted && !isFamily) {
      return {
        available: false,
        maxHullPercent: 0,
        tier: null,
        ...refusal('game.ship.repair.requiresTrusted', {
          tier: tierName(repTier),
        }),
      };
    }

    // Check once-per-visit limitation (lastFreeRepairDay is not current day)
    const lastFreeRepairDay =
      this.capabilities.getStoredNPCState(npcId)?.lastFreeRepairDay ?? null;
    const currentDay = this.capabilities.getDaysElapsed();
    if (lastFreeRepairDay !== null && lastFreeRepairDay === currentDay) {
      return {
        available: false,
        maxHullPercent: 0,
        tier: null,
        ...refusal('game.ship.repair.freeUsed'),
      };
    }

    // Determine max hull percent based on tier
    // The early return above leaves only Family or Trusted here
    const maxHullPercent = isFamily
      ? NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.family
      : NPC_BENEFITS_CONFIG.FREE_REPAIR_LIMITS.trusted;

    return {
      available: true,
      maxHullPercent: maxHullPercent,
      tier: isFamily ? 'family' : 'trusted',
      reason: null,
    };
  }

  /**
   * Apply free repair from NPC
   *
   * Validates free repair availability, then repairs up to the tier-appropriate
   * hull damage limit. Sets lastFreeRepairDay to current day to enforce
   * once-per-visit limitation.
   *
   * @param {string} npcId - NPC identifier
   * @param {number} hullDamagePercent - Hull damage to repair (0-100); capped at the ship's real damage
   * @returns {{ success: boolean, repairedPercent: number, message?: string, reason?: string|null }}
   */
  applyFreeRepair(npcId, hullDamagePercent) {
    // Validate with canGetFreeRepair
    const availability = this.canGetFreeRepair(npcId);
    if (!availability.available) {
      return {
        success: false,
        repairedPercent: 0,
        ...reasonOf(availability),
      };
    }

    // Validate hull damage parameter
    if (
      typeof hullDamagePercent !== 'number' ||
      hullDamagePercent < 0 ||
      hullDamagePercent > 100
    ) {
      return {
        success: false,
        repairedPercent: 0,
        ...refusal('game.ship.repair.invalidHullPercent'),
      };
    }

    const condition = this.capabilities.getShipCondition();
    const currentHull = condition.hull;
    // The ship's own damage caps the request, so a caller's stale or
    // overstated figure can't repair, or report, more than is broken
    const realDamage = SHIP_CONFIG.CONDITION_BOUNDS.MAX - currentHull;
    const actualRepairPercent = Math.min(
      hullDamagePercent,
      realDamage,
      availability.maxHullPercent
    );

    // Refused before recordFreeRepair, so a 0% repair can't use up the day's
    if (actualRepairPercent <= 0) {
      return {
        success: false,
        repairedPercent: 0,
        ...refusal('game.ship.repair.noHullDamage'),
      };
    }

    const newHull = currentHull + actualRepairPercent;

    // Update ship condition
    this.capabilities.updateShipCondition(
      newHull,
      condition.engine,
      condition.lifeSupport
    );

    this.capabilities.recordFreeRepair(npcId);

    return {
      success: true,
      repairedPercent: actualRepairPercent,
      message: t('game.ship.repair.freeRepaired', {
        percent: actualRepairPercent,
      }),
    };
  }
}
