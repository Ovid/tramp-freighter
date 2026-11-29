import {
  EVENT_NAMES,
  NEW_GAME_DEFAULTS,
  SHIP_CONFIG,
} from '@game/constants.js';
import { pickRandomFrom, seededFallback } from '@game/utils/seeded-random.js';
import { sanitizeShipName } from '@game/utils/string-utils.js';

import { BaseManager } from './base-manager.js';

// Same rule as NPC storage selections: a negative qty would move cargo the
// other way past the capacity check, a fractional one leaves fractional stacks
const INVALID_QTY_REASON = 'Quantity must be a positive whole number';
const isPositiveWholeNumber = (qty) => Number.isInteger(qty) && qty > 0;

/**
 * Ship Manager - Handles all ship-related operations
 *
 * Responsibilities:
 * - Ship quirks assignment and modifier application
 * - Ship condition management (hull, engine, life support)
 * - Ship upgrades validation and purchase
 * - Ship capabilities calculation
 * - Cargo management (regular and hidden)
 * - Ship name management
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').ShipCapabilities>}
 */
export class ShipManager extends BaseManager {
  /**
   * Assign random quirks to a ship
   *
   * Randomly selects 2-3 quirks from available quirks. Each quirk provides
   * both benefits and drawbacks to create interesting tradeoffs.
   *
   * Feature: ship-personality, Property 1: Quirk Assignment
   * Validates: Requirements 1.1, 1.2, 1.3
   *
   * @param {Function} rng - Random number generator function (default: a fixed seed)
   * @returns {string[]} Array of quirk IDs
   */
  assignShipQuirks(rng = seededFallback('ship-quirks')) {
    const quirkIds = Object.keys(SHIP_CONFIG.QUIRKS);
    const { QUIRK_ASSIGNMENT } = SHIP_CONFIG;
    const count =
      rng() < QUIRK_ASSIGNMENT.PROBABILITY_THRESHOLD
        ? QUIRK_ASSIGNMENT.MIN_COUNT
        : QUIRK_ASSIGNMENT.MAX_COUNT;
    const assigned = new Set();

    while (assigned.size < count) {
      const randomId = pickRandomFrom(quirkIds, rng);
      assigned.add(randomId);
    }

    return Array.from(assigned);
  }

  /**
   * Apply quirk modifiers to a base value
   *
   * Iterates through all quirks and applies relevant modifiers multiplicatively.
   * Quirks that don't affect the specified attribute are ignored.
   *
   * Example: If two quirks both affect fuelConsumption with modifiers 0.85 and 1.05,
   * the result is baseValue × 0.85 × 1.05 = baseValue × 0.8925
   *
   * Feature: ship-personality, Property 2: Quirk Effect Application
   * Validates: Requirements 1.4, 6.1, 6.2, 6.3, 6.4, 6.5
   *
   * @param {number} baseValue - Starting value before modifiers
   * @param {string} attribute - Attribute name (e.g., 'fuelConsumption', 'hullDegradation')
   * @param {string[]} quirks - Array of quirk IDs
   * @returns {number} Modified value after applying all relevant quirk modifiers
   */
  applyQuirkModifiers(baseValue, attribute, quirks) {
    let modified = baseValue;

    for (const quirkId of quirks) {
      const quirk = SHIP_CONFIG.QUIRKS[quirkId];

      // If quirk doesn't exist, this is a critical bug - fail loudly
      if (!quirk) {
        throw new Error(
          `Invalid quirk ID: ${quirkId} not found in SHIP_CONFIG.QUIRKS`
        );
      }

      // Only apply modifier if this quirk affects the specified attribute
      if (quirk.effects[attribute]) {
        modified *= quirk.effects[attribute];
      }
    }

    return modified;
  }

  /**
   * Get quirk definition by ID
   *
   * Returns the quirk definition object from SHIP_CONFIG.QUIRKS constant.
   * Used by UI to display quirk information.
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {Object|null} Quirk definition or null if not found
   */
  getQuirkDefinition(quirkId) {
    return SHIP_CONFIG.QUIRKS[quirkId] || null;
  }

  /**
   * Add a quirk to the ship (dev admin only)
   *
   * Used by dev admin panel for testing. Does not add duplicate quirks.
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {Object} { success: boolean, reason: string }
   */
  addQuirk(quirkId) {
    const quirk = SHIP_CONFIG.QUIRKS[quirkId];
    if (!quirk) {
      return { success: false, reason: 'Unknown quirk' };
    }

    const ship = this.capabilities.getOwnState();
    if (ship.quirks.includes(quirkId)) {
      return { success: false, reason: 'Quirk already installed' };
    }

    ship.quirks.push(quirkId);
    this.capabilities.emit(EVENT_NAMES.QUIRKS_CHANGED, [...ship.quirks]);
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Remove a quirk from the ship (dev admin only)
   *
   * Used by dev admin panel for testing.
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {Object} { success: boolean, reason: string }
   */
  removeQuirk(quirkId) {
    const ship = this.capabilities.getOwnState();
    const index = ship.quirks.indexOf(quirkId);
    if (index === -1) {
      return { success: false, reason: 'Quirk not installed' };
    }

    ship.quirks.splice(index, 1);
    this.capabilities.emit(EVENT_NAMES.QUIRKS_CHANGED, [...ship.quirks]);
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Get upgrade definition by ID
   *
   * Returns the upgrade definition object from SHIP_CONFIG.UPGRADES constant.
   * Used by UI to display upgrade information.
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {Object|null} Upgrade definition or null if not found
   */
  getUpgradeDefinition(upgradeId) {
    return (
      SHIP_CONFIG.UPGRADES[upgradeId] ||
      SHIP_CONFIG.QUEST_UPGRADES[upgradeId] ||
      null
    );
  }

  /**
   * Add an upgrade to the ship without charging credits
   *
   * Used by quest rewards and the dev admin panel. Accepts shop and
   * quest-only upgrades. Does not add duplicate upgrades.
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {Object} { success: boolean, reason: string }
   */
  addUpgrade(upgradeId) {
    if (!this.getUpgradeDefinition(upgradeId)) {
      return { success: false, reason: 'Unknown upgrade' };
    }

    const ship = this.capabilities.getOwnState();
    if (ship.upgrades.includes(upgradeId)) {
      return { success: false, reason: 'Upgrade already installed' };
    }

    ship.upgrades.push(upgradeId);

    // Apply upgrade effects to ship capabilities
    const capabilities = this.calculateShipCapabilities();

    // Update ship state with new capabilities
    if (capabilities.cargoCapacity !== ship.cargoCapacity) {
      ship.cargoCapacity = capabilities.cargoCapacity;
      this.capabilities.emit(
        EVENT_NAMES.CARGO_CAPACITY_CHANGED,
        capabilities.cargoCapacity
      );
    }
    if (capabilities.hiddenCargoCapacity !== ship.hiddenCargoCapacity) {
      ship.hiddenCargoCapacity = capabilities.hiddenCargoCapacity;
    }
    if (capabilities.fuelCapacity !== ship.fuelCapacity) {
      ship.fuelCapacity = capabilities.fuelCapacity;
      this.capabilities.emit(
        EVENT_NAMES.FUEL_CAPACITY_CHANGED,
        capabilities.fuelCapacity
      );
    }

    this.capabilities.emit(EVENT_NAMES.UPGRADES_CHANGED, [...ship.upgrades]);
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Remove an upgrade from the ship (dev admin only)
   *
   * Used by dev admin panel for testing.
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {Object} { success: boolean, reason: string }
   */
  removeUpgrade(upgradeId) {
    const ship = this.capabilities.getOwnState();
    const index = ship.upgrades.indexOf(upgradeId);
    if (index === -1) {
      return { success: false, reason: 'Upgrade not installed' };
    }

    ship.upgrades.splice(index, 1);

    // Recalculate ship capabilities
    const capabilities = this.calculateShipCapabilities();

    // Update ship state with new capabilities
    if (capabilities.cargoCapacity !== ship.cargoCapacity) {
      ship.cargoCapacity = capabilities.cargoCapacity;
      this.capabilities.emit(
        EVENT_NAMES.CARGO_CAPACITY_CHANGED,
        capabilities.cargoCapacity
      );
    }
    if (capabilities.hiddenCargoCapacity !== ship.hiddenCargoCapacity) {
      ship.hiddenCargoCapacity = capabilities.hiddenCargoCapacity;
    }
    if (capabilities.fuelCapacity !== ship.fuelCapacity) {
      ship.fuelCapacity = capabilities.fuelCapacity;
      this.capabilities.emit(
        EVENT_NAMES.FUEL_CAPACITY_CHANGED,
        capabilities.fuelCapacity
      );
      // Clamp fuel to new capacity so it never exceeds the max
      if (ship.fuel > capabilities.fuelCapacity) {
        this.capabilities.updateFuel(capabilities.fuelCapacity);
      }
    }

    this.capabilities.emit(EVENT_NAMES.UPGRADES_CHANGED, [...ship.upgrades]);
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Update ship name
   *
   * @param {string} newName - New ship name (will be sanitized)
   */
  updateShipName(newName) {
    const sanitized = sanitizeShipName(newName);
    const ship = this.capabilities.getOwnState();
    ship.name = sanitized;
    this.capabilities.emit(EVENT_NAMES.SHIP_NAME_CHANGED, sanitized);
    this.capabilities.markDirty();
  }

  /**
   * Update ship condition values
   *
   * All values are clamped to valid range to prevent invalid states.
   * Checks for condition warnings and emits them if thresholds are crossed.
   *
   * @param {number} hull - Hull integrity percentage
   * @param {number} engine - Engine condition percentage
   * @param {number} lifeSupport - Life support condition percentage
   */
  updateShipCondition(hull, engine, lifeSupport) {
    const ship = this.capabilities.getOwnState();

    // Clamp all values to valid range
    ship.hull = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(SHIP_CONFIG.CONDITION_BOUNDS.MAX, hull)
    );
    ship.engine = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(SHIP_CONFIG.CONDITION_BOUNDS.MAX, engine)
    );
    ship.lifeSupport = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(SHIP_CONFIG.CONDITION_BOUNDS.MAX, lifeSupport)
    );

    this.capabilities.emit(EVENT_NAMES.SHIP_CONDITION_CHANGED, {
      hull: ship.hull,
      engine: ship.engine,
      lifeSupport: ship.lifeSupport,
    });

    // Check for warnings and emit them
    const warnings = this.checkConditionWarnings();
    if (warnings.length > 0) {
      warnings.forEach((warning) => {
        this.capabilities.emit(EVENT_NAMES.CONDITION_WARNING, warning);
      });
    }
  }

  /**
   * Get ship condition values
   * @returns {Object} { hull, engine, lifeSupport }
   */
  getShipCondition() {
    const ship = this.capabilities.getOwnState();
    return {
      hull: ship.hull,
      engine: ship.engine,
      lifeSupport: ship.lifeSupport,
    };
  }

  /**
   * Check ship condition and return warnings for systems below thresholds
   *
   * Evaluates current ship condition against warning thresholds and returns
   * an array of warning objects for systems that need attention.
   *
   * @returns {Array} Array of warning objects: { system: string, message: string, severity: string }
   */
  checkConditionWarnings() {
    const condition = this.getShipCondition();
    if (!condition) return [];

    const warnings = [];

    // Hull integrity affects cargo safety during jumps
    if (condition.hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL) {
      warnings.push({
        system: 'hull',
        message: 'Risk of cargo loss during jumps',
        severity: 'warning',
      });
    }

    // Engine degradation increases fuel consumption and travel time
    if (condition.engine < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE) {
      warnings.push({
        system: 'engine',
        message: 'Jump failure risk - immediate repairs recommended',
        severity: 'warning',
      });
    }

    // Life support failure is catastrophic
    if (
      condition.lifeSupport <
      SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.LIFE_SUPPORT
    ) {
      warnings.push({
        system: 'lifeSupport',
        message: 'Critical condition - urgent repairs required',
        severity: 'critical',
      });
    }

    return warnings;
  }

  /**
   * Validate upgrade purchase
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {Object} { valid: boolean, reason: string }
   */
  validateUpgradePurchase(upgradeId) {
    const ship = this.capabilities.getOwnState();
    const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];

    if (!upgrade) {
      return { valid: false, reason: 'Unknown upgrade' };
    }

    // Check if already installed
    if (ship.upgrades.includes(upgradeId)) {
      return { valid: false, reason: 'Already installed' };
    }

    // Check credits
    if (this.capabilities.getCredits() < upgrade.cost) {
      return { valid: false, reason: 'Insufficient credits' };
    }

    return { valid: true, reason: '' };
  }

  /**
   * Purchase and install an upgrade
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {Object} { success: boolean, reason: string }
   */
  purchaseUpgrade(upgradeId) {
    // Validate purchase
    const validation = this.validateUpgradePurchase(upgradeId);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const ship = this.capabilities.getOwnState();
    const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];

    // Deduct credits through capabilities
    this.capabilities.updateCredits(
      this.capabilities.getCredits() - upgrade.cost
    );

    // Add upgrade to ship
    ship.upgrades.push(upgradeId);

    // Apply upgrade effects to ship capabilities
    const capabilities = this.calculateShipCapabilities();

    // Update ship state with new capabilities
    if (capabilities.cargoCapacity !== ship.cargoCapacity) {
      ship.cargoCapacity = capabilities.cargoCapacity;
      this.capabilities.emit(
        EVENT_NAMES.CARGO_CAPACITY_CHANGED,
        capabilities.cargoCapacity
      );
    }
    if (capabilities.hiddenCargoCapacity !== ship.hiddenCargoCapacity) {
      ship.hiddenCargoCapacity = capabilities.hiddenCargoCapacity;
    }
    if (capabilities.fuelCapacity !== ship.fuelCapacity) {
      ship.fuelCapacity = capabilities.fuelCapacity;
      this.capabilities.emit(
        EVENT_NAMES.FUEL_CAPACITY_CHANGED,
        capabilities.fuelCapacity
      );
    }

    // Emit upgrade change event
    this.capabilities.emit(EVENT_NAMES.UPGRADES_CHANGED, [...ship.upgrades]);

    // Persist immediately - upgrade purchases modify credits and ship state
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Calculate ship capabilities with all upgrades applied
   *
   * Computes effective ship capabilities by applying all installed upgrades
   * to base ship configuration. Used for fuel capacity, cargo capacity,
   * and operational efficiency modifiers.
   *
   * @returns {Object} Ship capabilities with all upgrades applied
   */
  calculateShipCapabilities() {
    const ship = this.capabilities.getOwnState();
    const baseCapabilities = {
      fuelCapacity: SHIP_CONFIG.FUEL_CAPACITY,
      cargoCapacity: NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY,
      fuelConsumption: 1.0, // Multiplier for fuel consumption
      hullDegradation: 1.0, // Multiplier for hull degradation
      lifeSupportDrain: 1.0, // Multiplier for life support drain
      hiddenCargoCapacity: 0, // Base ship has no hidden cargo
    };

    // Apply each installed upgrade
    for (const upgradeId of ship.upgrades) {
      const upgrade = this.getUpgradeDefinition(upgradeId);
      if (!upgrade) {
        this.warn(`Unknown upgrade installed: ${upgradeId}`);
        continue;
      }

      // Apply upgrade effects
      if (upgrade.effects.fuelCapacity) {
        baseCapabilities.fuelCapacity += upgrade.effects.fuelCapacity;
      }
      if (upgrade.effects.cargoCapacity) {
        baseCapabilities.cargoCapacity += upgrade.effects.cargoCapacity;
      }
      if (upgrade.effects.fuelConsumption) {
        baseCapabilities.fuelConsumption *= upgrade.effects.fuelConsumption;
      }
      if (upgrade.effects.hullDegradation) {
        baseCapabilities.hullDegradation *= upgrade.effects.hullDegradation;
      }
      if (upgrade.effects.lifeSupportDrain) {
        baseCapabilities.lifeSupportDrain *= upgrade.effects.lifeSupportDrain;
      }
      if (upgrade.effects.hiddenCargoCapacity) {
        baseCapabilities.hiddenCargoCapacity +=
          upgrade.effects.hiddenCargoCapacity;
      }
    }

    return baseCapabilities;
  }

  /**
   * Get current fuel capacity based on installed upgrades
   *
   * Base capacity is 100, Extended Fuel Tank upgrade increases it to 150.
   * Also stored in state for event system initial-state extraction.
   *
   * @returns {number} Maximum fuel capacity
   */
  getFuelCapacity() {
    const capabilities = this.calculateShipCapabilities();
    return capabilities.fuelCapacity;
  }

  /**
   * Get hidden cargo array
   *
   * Returns the ship's hidden cargo compartment contents.
   * Hidden cargo is separate from regular cargo and not visible
   * during customs inspections unless discovered.
   *
   * @returns {Array} Array of hidden cargo stacks
   */
  getHiddenCargo() {
    const ship = this.capabilities.getOwnState();
    return ship.hiddenCargo;
  }

  clearHiddenCargo() {
    this.updateHiddenCargo([]);
  }

  /**
   * The one writer of the hidden hold. It stores a copy of each stack, and
   * the hold in state is never edited, so an announced hold stays as it was
   * announced.
   *
   * @param {Array} newHiddenCargo - Replacement hidden hold; its stacks may
   *   be read-only views
   */
  updateHiddenCargo(newHiddenCargo) {
    const hold = newHiddenCargo.map((stack) => ({ ...stack }));
    this.capabilities.getOwnState().hiddenCargo = hold;
    this.capabilities.emit(EVENT_NAMES.HIDDEN_CARGO_CHANGED, hold);
  }

  // Works on copies of both holds and their stacks, so neither the holds in
  // state nor any announced hold is edited.
  _transfer(fromHold, toHold, index, qty) {
    const from = fromHold.map((s) => ({ ...s }));
    const to = toHold.map((s) => ({ ...s }));
    const moved = from[index];
    moved.qty -= qty;
    if (moved.qty <= 0) {
      from.splice(index, 1);
    }
    // Stacks with matching good, buyPrice and missionId
    this.addToCargoArray(to, moved, qty);
    return { from, to };
  }

  /**
   * Returns the hidden cargo units still free: the capacity the ship's
   * upgrades give, less what is already hidden.
   *
   * @returns {number}
   */
  getHiddenCargoRemaining() {
    const used = this.capabilities
      .getOwnState()
      .hiddenCargo.reduce((total, stack) => total + stack.qty, 0);
    return this.getHiddenCargoCapacity() - used;
  }

  /**
   * Returns the hidden cargo units the ship's upgrades give.
   *
   * @returns {number}
   */
  getHiddenCargoCapacity() {
    return this.calculateShipCapabilities().hiddenCargoCapacity;
  }

  /**
   * Returns whether moveToHiddenCargo would accept these arguments, and why
   * not.
   *
   * @param {number} cargoIndex - Index of the stack in regular cargo
   * @param {number} qty - Quantity to move
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateMoveToHidden(cargoIndex, qty) {
    const ship = this.capabilities.getOwnState();

    // By index, not good name: stacks can share a good (e.g. two missions)
    if (!ship.cargo[cargoIndex]) {
      return { valid: false, reason: 'Invalid cargo stack' };
    }

    if (!isPositiveWholeNumber(qty)) {
      return { valid: false, reason: INVALID_QTY_REASON };
    }

    const cargoStack = ship.cargo[cargoIndex];
    if (qty > cargoStack.qty) {
      return { valid: false, reason: 'Not enough quantity in cargo' };
    }

    if (qty > this.getHiddenCargoRemaining()) {
      return { valid: false, reason: 'Not enough hidden cargo space' };
    }

    return { valid: true, reason: null };
  }

  /**
   * Move cargo from regular cargo to hidden cargo
   *
   * @param {number} cargoIndex - Index of the stack in regular cargo
   * @param {number} qty - Quantity to move
   * @returns {Object} { success: boolean, reason: string }
   */
  moveToHiddenCargo(cargoIndex, qty) {
    const validation = this.validateMoveToHidden(cargoIndex, qty);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const ship = this.capabilities.getOwnState();

    const { from, to } = this._transfer(
      ship.cargo,
      ship.hiddenCargo,
      cargoIndex,
      qty
    );
    this.capabilities.updateCargo(from);
    this.updateHiddenCargo(to);

    // Persist immediately - cargo changes should be saved
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Returns whether moveToRegularCargo would accept these arguments, and why
   * not.
   *
   * @param {number} hiddenIndex - Index of the stack in hidden cargo
   * @param {number} qty - Quantity to move
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateMoveToRegular(hiddenIndex, qty) {
    const ship = this.capabilities.getOwnState();

    if (!ship.hiddenCargo[hiddenIndex]) {
      return { valid: false, reason: 'Invalid cargo stack' };
    }

    if (!isPositiveWholeNumber(qty)) {
      return { valid: false, reason: INVALID_QTY_REASON };
    }

    const hiddenStack = ship.hiddenCargo[hiddenIndex];
    if (qty > hiddenStack.qty) {
      return { valid: false, reason: 'Not enough quantity in hidden cargo' };
    }

    // Passengers take hold space too
    if (qty > this.capabilities.getCargoRemaining()) {
      return { valid: false, reason: 'Not enough regular cargo space' };
    }

    return { valid: true, reason: null };
  }

  /**
   * Move cargo from hidden cargo to regular cargo
   *
   * @param {number} hiddenIndex - Index of the stack in hidden cargo
   * @param {number} qty - Quantity to move
   * @returns {Object} { success: boolean, reason: string }
   */
  moveToRegularCargo(hiddenIndex, qty) {
    const validation = this.validateMoveToRegular(hiddenIndex, qty);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const ship = this.capabilities.getOwnState();

    const { from, to } = this._transfer(
      ship.hiddenCargo,
      ship.cargo,
      hiddenIndex,
      qty
    );
    this.updateHiddenCargo(from);
    this.capabilities.updateCargo(to);

    // Persist immediately - cargo changes should be saved
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Add cargo to a cargo array with proper stacking
   *
   * Edits cargoArray and its stacks in place, so pass a copy of a hold, never
   * the hold in state: subscribers keep the hold they were announced.
   *
   * @param {Array} cargoArray - Target cargo array
   * @param {Object} sourceStack - Source cargo stack
   * @param {number} qty - Quantity to add
   */
  addToCargoArray(cargoArray, sourceStack, qty) {
    // Find existing stack with matching good, buyPrice and missionId
    const existingIndex = cargoArray.findIndex(
      (stack) =>
        stack.good === sourceStack.good &&
        stack.buyPrice === sourceStack.buyPrice &&
        stack.missionId === sourceStack.missionId
    );

    if (existingIndex !== -1) {
      // Add to existing stack
      cargoArray[existingIndex].qty += qty;
    } else {
      // Create new stack
      // Spread so missionId survives; dropping it turns mission cargo into
      // unpriced "sellable" goods (issue #57)
      cargoArray.push({ ...sourceStack, qty });
    }
  }

  removeCargoForMission(goodType, quantity) {
    const ship = this.capabilities.getOwnState();
    const relevantStacks = ship.cargo.filter((c) => c.good === goodType);
    const totalAvailable = relevantStacks.reduce((sum, c) => sum + c.qty, 0);

    if (totalAvailable < quantity) {
      return { success: false, reason: `Not enough ${goodType}.` };
    }

    const cargo = ship.cargo.map((s) => ({ ...s }));
    let remaining = quantity;
    for (let i = cargo.length - 1; i >= 0 && remaining > 0; i--) {
      if (cargo[i].good === goodType) {
        const removeFromStack = Math.min(cargo[i].qty, remaining);
        cargo[i].qty -= removeFromStack;
        remaining -= removeFromStack;
        if (cargo[i].qty <= 0) {
          cargo.splice(i, 1);
        }
      }
    }

    this.capabilities.updateCargo(cargo);
    this.capabilities.markDirty();
    return { success: true };
  }
}
