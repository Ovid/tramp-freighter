import {
  NPC_BENEFITS_CONFIG,
  REPAIR_CONFIG,
  REPUTATION_BOUNDS,
  SHIP_CONFIG,
} from '@game/constants.js';
import { ceilCredits } from '@game/utils/credits.js';

import { BaseManager } from './base-manager.js';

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
 * @extends {BaseManager<import('@game/state/capabilities.js').RepairCapabilities>}
 */
export class RepairManager extends BaseManager {
  /**
   * Calculate repair cost for a ship system
   *
   * Cost is ₡50 per 1% restored, rounded up. If system is already at maximum
   * condition, cost is 0.
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @param {number} currentCondition - Current condition percentage
   * @param {number} discount - Discount fraction (0-1), e.g. 0.1 for 10% off
   * @returns {number} Cost in credits (ceiled integer)
   */
  getRepairCost(systemType, amount, currentCondition, discount = 0) {
    // If already at max, no cost
    if (currentCondition >= SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return 0;
    }

    // Calculate cost at ₡50 per 1%
    const baseCost = amount * REPAIR_CONFIG.COST_PER_PERCENT;
    return ceilCredits(baseCost * (1 - discount));
  }

  /**
   * Returns whether repairShipSystem would accept these arguments, and why not.
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @param {number} discount - Discount fraction (0-1), e.g. 0.1 for 10% off
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRepair(systemType, amount, discount = 0) {
    if (!REPAIR_CONFIG.SYSTEMS.includes(systemType)) {
      return { valid: false, reason: 'Invalid system type' };
    }

    const currentCondition = this.capabilities.getShipCondition()[systemType];
    const credits = this.capabilities.getCredits();
    const cost = this.getRepairCost(
      systemType,
      amount,
      currentCondition,
      discount
    );

    // Validation order matters for user experience:
    // 1. Check for positive amount (basic input validation)
    // 2. Check if system already at max (no repair needed)
    // 3. Check credits (player can fix by earning money)
    // 4. Check if would exceed max (player can fix by reducing amount)

    // Fractional amounts are fine (conditions are fractional), but NaN
    // passes every comparison below
    if (!Number.isFinite(amount) || amount <= 0) {
      return { valid: false, reason: 'Repair amount must be positive' };
    }

    if (currentCondition >= SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return { valid: false, reason: 'System already at maximum condition' };
    }

    if (cost > credits) {
      return { valid: false, reason: 'Insufficient credits for repair' };
    }

    if (currentCondition + amount > SHIP_CONFIG.CONDITION_BOUNDS.MAX) {
      return {
        valid: false,
        reason: 'Repair would exceed maximum condition',
      };
    }

    return { valid: true, reason: null };
  }

  /**
   * Execute repair transaction for a ship system
   *
   * @param {ShipSystem} systemType
   * @param {number} amount - Percentage points to restore
   * @param {number} discount - Discount fraction (0-1), e.g. 0.1 for 10% off
   * @returns {{ success: boolean, reason: string|null }}
   */
  repairShipSystem(systemType, amount, discount = 0) {
    const validation = this.validateRepair(systemType, amount, discount);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const condition = this.capabilities.getShipCondition();
    const currentCondition = condition[systemType];
    const credits = this.capabilities.getCredits();
    const cost = this.getRepairCost(
      systemType,
      amount,
      currentCondition,
      discount
    );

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
   * @param {number} discount - Discount fraction (0-1)
   * @returns {number} Cost in credits (ceiled integer)
   */
  getRepairAllCost(discount = 0) {
    const condition = this.capabilities.getShipCondition();
    const totalAmount = REPAIR_CONFIG.SYSTEMS.reduce(
      (sum, sys) =>
        sum + Math.max(0, SHIP_CONFIG.CONDITION_BOUNDS.MAX - condition[sys]),
      0
    );
    return Math.ceil(
      totalAmount * REPAIR_CONFIG.COST_PER_PERCENT * (1 - discount)
    );
  }

  /**
   * Returns whether repairAll would succeed at `discount`, and why not.
   *
   * @param {number} discount - Discount fraction (0-1)
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRepairAll(discount = 0) {
    const cost = this.getRepairAllCost(discount);
    if (cost === 0) {
      return {
        valid: false,
        reason: 'All systems already at maximum condition',
      };
    }
    if (this.capabilities.getCredits() < cost) {
      return { valid: false, reason: 'Insufficient credits for full repair' };
    }
    return { valid: true, reason: null };
  }

  /**
   * Restore every system to maximum in a single charge
   *
   * @param {number} discount - Discount fraction (0-1)
   * @returns {{ success: boolean, reason: string | null }}
   */
  repairAll(discount = 0) {
    const validation = this.validateRepairAll(discount);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const cost = this.getRepairAllCost(discount);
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
   * @param {number} discount - Discount fraction (0-1), e.g. 0.1 for 10% off
   * @returns {boolean}
   */
  canAffordStandardRepair(systemType, discount = 0) {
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
      this.getRepairCost(systemType, cheapest, currentCondition, discount)
    );
  }

  /**
   * Returns whether applyEmergencyPatch would accept `systemType`, and why not.
   *
   * @param {ShipSystem} systemType
   * @param {number} discount - Repair discount the panel's buttons apply
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateEmergencyPatch(systemType, discount = 0) {
    if (!REPAIR_CONFIG.SYSTEMS.includes(systemType)) {
      return { valid: false, reason: 'Invalid system type' };
    }

    if (
      this.capabilities.getShipCondition()[systemType] >
      REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD
    ) {
      return {
        valid: false,
        reason: `${systemType} is not critically damaged`,
      };
    }

    if (this.canAffordStandardRepair(systemType, discount)) {
      return { valid: false, reason: 'You can afford standard repair' };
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
   * @param {number} discount - Repair discount the panel's buttons apply
   * @returns {{ success: boolean, reason: string | null }}
   */
  applyEmergencyPatch(systemType, discount = 0) {
    const validation = this.validateEmergencyPatch(systemType, discount);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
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
    const systemDisplayNames = {
      hull: 'Hull',
      engine: 'Engine',
      lifeSupport: 'Life Support',
    };

    if (!REPAIR_CONFIG.SYSTEMS.includes(targetType)) {
      return { valid: false, reason: 'Invalid system type' };
    }

    const condition = this.capabilities.getShipCondition();
    const currentTargetCondition = condition[targetType];

    if (currentTargetCondition > REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
      return {
        valid: false,
        reason: `${targetType} is not critically damaged`,
      };
    }

    const donorSystems = new Set(donations.map((d) => d.system));
    // Each donation is checked against the donor's condition alone, so a
    // repeated donor could take it below the floor
    if (donorSystems.size < donations.length) {
      return { valid: false, reason: 'Each system can donate only once' };
    }

    for (const donation of donations) {
      if (!REPAIR_CONFIG.SYSTEMS.includes(donation.system)) {
        return { valid: false, reason: 'Invalid donor system type' };
      }

      if (donation.system === targetType) {
        return {
          valid: false,
          reason: `${systemDisplayNames[donation.system]} cannot donate to itself`,
        };
      }

      if (!Number.isFinite(donation.amount) || donation.amount <= 0) {
        return { valid: false, reason: 'Donation amount must be positive' };
      }

      const donorCondition = condition[donation.system];

      if (donorCondition <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
        return {
          valid: false,
          reason: `${systemDisplayNames[donation.system]} is critically damaged and cannot donate`,
        };
      }

      if (donation.amount > maxDonation(donorCondition)) {
        return {
          valid: false,
          reason: `${systemDisplayNames[donation.system]} would fall below minimum safe condition`,
        };
      }
    }

    const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
    const required = requiredDonation(currentTargetCondition);

    if (totalDonated < required) {
      return {
        valid: false,
        reason: `Total donated (${totalDonated}) is insufficient — need at least ${required}`,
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
      return { success: false, reason: validation.reason };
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
   * @returns {{ available: boolean, maxHullPercent: number, reason: string | null }}
   */
  canGetFreeRepair(npcId) {
    // Validate NPC ID
    this.capabilities.validateAndGetNPCData(npcId);

    const notHere = this.capabilities.notHereReason(npcId);
    if (notHere) {
      return { available: false, maxHullPercent: 0, reason: notHere };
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
        reason: `Requires Trusted relationship (currently ${repTier.name})`,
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
        reason: 'Free repair already used once per visit',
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
   * @param {number} hullDamagePercent - Current hull damage percentage (0-100)
   * @returns {{ success: boolean, repairedPercent: number, message?: string, reason?: string|null }}
   */
  applyFreeRepair(npcId, hullDamagePercent) {
    // Validate with canGetFreeRepair
    const availability = this.canGetFreeRepair(npcId);
    if (!availability.available) {
      return {
        success: false,
        repairedPercent: 0,
        reason: availability.reason,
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
        reason: 'Invalid hull damage percentage',
      };
    }

    // Refused before recordFreeRepair, so a 0% repair can't use up the day's
    if (hullDamagePercent === 0) {
      return {
        success: false,
        repairedPercent: 0,
        reason: 'No hull damage to repair',
      };
    }

    const condition = this.capabilities.getShipCondition();

    // Calculate repair amount (up to maxHullPercent of hull damage)
    const maxRepairPercent = availability.maxHullPercent;
    const actualRepairPercent = Math.min(hullDamagePercent, maxRepairPercent);

    // Apply repair to ship hull
    const currentHull = condition.hull;
    const newHull = Math.min(
      SHIP_CONFIG.CONDITION_BOUNDS.MAX,
      currentHull + actualRepairPercent
    );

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
      message: `Repaired ${actualRepairPercent}% hull damage`,
    };
  }
}
