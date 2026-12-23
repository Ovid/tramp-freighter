/**
 * @fileoverview Owns the ship: its name, condition, quirks, upgrades, and both
 * holds.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { TradingSystem } from '@game/game-trading.js';
import { refuseUnloadableStacks } from '@game/state/cargo-stack-check.js';
import { passengerCargoUsed, tradeCargoUsed } from '@game/utils/cargo-space.js';
import { goodName } from '@game/utils/display-names.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { pickRandomFrom, seededFallback } from '@game/utils/seeded-random.js';
import { computeShipCapabilities } from '@game/utils/ship-capabilities.js';
import {
  getShipEffect,
  getUpgradeDefinition,
} from '@game/utils/ship-effects.js';
import { sanitizeShipName } from '@game/utils/string-utils.js';
import { getLocale, t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} ShipCapabilities
 *
 * @property {() => import('@game/state/game-state').ShipState} getOwnState
 *   Returns: state.ship; ShipManager owns all of it
 * @property {() => import('@game/state/game-state').Mission[]} getActiveMissions
 *   For the cargo space passengers take
 *
 * @property {function(): number} getCredits
 * @property {function(number): void} updateCredits
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

// Same rule as NPC storage selections: a negative qty would move cargo the
// other way past the capacity check, a fractional one leaves fractional stacks
/** @param {number} qty */
const isPositiveWholeNumber = (qty) => Number.isInteger(qty) && qty > 0;

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */

/** @typedef {(typeof SHIP_CONFIG.QUIRKS)[keyof typeof SHIP_CONFIG.QUIRKS]} QuirkDefinition */
/** @typedef {(typeof SHIP_CONFIG.UPGRADES)[keyof typeof SHIP_CONFIG.UPGRADES]} UpgradeDefinition */
/** @typedef {{system: string, message: string, severity: string}} ConditionWarning */

// Ids come from saves and UI, so a lookup can miss
/** @type {Record<string, QuirkDefinition|undefined>} */
const QUIRKS = SHIP_CONFIG.QUIRKS;
/** @type {Record<string, UpgradeDefinition|undefined>} */
const UPGRADES = SHIP_CONFIG.UPGRADES;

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
 * @extends {BaseManager<ShipCapabilities>}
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
   * @param {() => number} rng - Random number generator (default: a fixed seed)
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
    for (const quirkId of quirks) {
      // An unknown id here means corrupt state; fail loudly
      if (!QUIRKS[quirkId]) {
        throw new Error(
          `Invalid quirk ID: ${quirkId} not found in SHIP_CONFIG.QUIRKS`
        );
      }
    }
    return baseValue * getShipEffect(attribute, quirks);
  }

  /**
   * Get quirk definition by ID
   *
   * Returns the quirk definition object from SHIP_CONFIG.QUIRKS constant.
   * Used by UI to display quirk information.
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {QuirkDefinition|null} Quirk definition or null if not found
   */
  getQuirkDefinition(quirkId) {
    return QUIRKS[quirkId] || null;
  }

  /**
   * Add a quirk to the ship (dev admin only)
   *
   * Used by dev admin panel for testing. Does not add duplicate quirks.
   *
   * @param {string} quirkId - Quirk identifier
   * @returns {{ success: boolean, reason: string|null }}
   */
  addQuirk(quirkId) {
    const quirk = QUIRKS[quirkId];
    if (!quirk) {
      return { success: false, ...refusal('game.ship.quirk.unknown') };
    }

    const ship = this.capabilities.getOwnState();
    if (ship.quirks.includes(quirkId)) {
      return { success: false, ...refusal('game.ship.quirk.alreadyInstalled') };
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
   * @returns {{ success: boolean, reason: string|null }}
   */
  removeQuirk(quirkId) {
    const ship = this.capabilities.getOwnState();
    const index = ship.quirks.indexOf(quirkId);
    if (index === -1) {
      return { success: false, ...refusal('game.ship.quirk.notInstalled') };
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
   * @returns {import('@game/state/game-state').UpgradeDefinition|null} Upgrade definition or null if not found
   */
  getUpgradeDefinition(upgradeId) {
    return getUpgradeDefinition(upgradeId);
  }

  /**
   * Add an upgrade to the ship without charging credits
   *
   * Used by quest rewards and the dev admin panel. Accepts shop and
   * quest-only upgrades. Does not add duplicate upgrades.
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {{ success: boolean, reason: string|null }}
   */
  addUpgrade(upgradeId) {
    if (!this.getUpgradeDefinition(upgradeId)) {
      return { success: false, ...refusal('game.ship.upgrade.unknown') };
    }

    const ship = this.capabilities.getOwnState();
    if (ship.upgrades.includes(upgradeId)) {
      return {
        success: false,
        ...refusal('game.ship.upgrade.alreadyInstalled'),
      };
    }

    ship.upgrades.push(upgradeId);
    this.commitUpgradeChange();

    return { success: true, reason: '' };
  }

  /**
   * Remove an upgrade from the ship (dev admin only)
   *
   * Used by dev admin panel for testing.
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {{ success: boolean, reason: string|null }}
   */
  removeUpgrade(upgradeId) {
    const ship = this.capabilities.getOwnState();
    const index = ship.upgrades.indexOf(upgradeId);
    if (index === -1) {
      return { success: false, ...refusal('game.ship.upgrade.notInstalled') };
    }

    ship.upgrades.splice(index, 1);
    this.commitUpgradeChange();

    return { success: true, reason: '' };
  }

  /**
   * Re-derives the ship's capabilities, emits UPGRADES_CHANGED and schedules
   * a save. Call after every change to the installed upgrades.
   *
   * @private
   */
  commitUpgradeChange() {
    const ship = this.capabilities.getOwnState();
    this.applyCapabilities();
    this.capabilities.emit(EVENT_NAMES.UPGRADES_CHANGED, [...ship.upgrades]);
    this.capabilities.markDirty();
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
    this.capabilities.markDirty();
  }

  /**
   * Get ship condition values
   * @returns {import('@game/state/game-state').ShipCondition}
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
   * @returns {ConditionWarning[]}
   */
  checkConditionWarnings() {
    const condition = this.getShipCondition();
    if (!condition) return [];

    /** @type {ConditionWarning[]} */
    const warnings = [];

    // Hull integrity affects cargo safety during jumps
    if (condition.hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL) {
      warnings.push({
        system: 'hull',
        message: t('game.ship.warning.hull'),
        severity: 'warning',
      });
    }

    // Engine degradation increases fuel consumption and travel time
    if (condition.engine < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE) {
      warnings.push({
        system: 'engine',
        message: t('game.ship.warning.engine'),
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
        message: t('game.ship.warning.lifeSupport'),
        severity: 'critical',
      });
    }

    return warnings;
  }

  /**
   * Validate upgrade purchase
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {{ valid: boolean, reason: string|null }}
   */
  validateUpgradePurchase(upgradeId) {
    const ship = this.capabilities.getOwnState();
    const upgrade = UPGRADES[upgradeId];

    if (!upgrade) {
      return { valid: false, ...refusal('game.ship.upgrade.unknown') };
    }

    // Check if already installed
    if (ship.upgrades.includes(upgradeId)) {
      return { valid: false, ...refusal('game.ship.upgrade.installed') };
    }

    // Check credits
    if (this.capabilities.getCredits() < upgrade.cost) {
      return { valid: false, ...refusal('game.trade.insufficientCredits') };
    }

    return { valid: true, reason: '' };
  }

  /**
   * Purchase and install an upgrade
   *
   * @param {string} upgradeId - Upgrade identifier
   * @returns {{ success: boolean, reason: string|null }}
   */
  purchaseUpgrade(upgradeId) {
    // Validate purchase
    const validation = this.validateUpgradePurchase(upgradeId);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const ship = this.capabilities.getOwnState();
    const upgrade = UPGRADES[upgradeId];
    if (!upgrade) {
      throw new Error(
        `Upgrade ${upgradeId} passed validation but is not in SHIP_CONFIG.UPGRADES`
      );
    }

    // Deduct credits through capabilities
    this.capabilities.updateCredits(
      this.capabilities.getCredits() - upgrade.cost
    );

    ship.upgrades.push(upgradeId);
    this.commitUpgradeChange();

    return { success: true, reason: '' };
  }

  /**
   * Calculate ship capabilities with all upgrades applied
   *
   * Computes effective ship capabilities by applying all installed upgrades
   * to base ship configuration. Used for fuel capacity, cargo capacity,
   * and operational efficiency modifiers.
   *
   * @returns {ReturnType<typeof computeShipCapabilities>}
   */
  calculateShipCapabilities() {
    return computeShipCapabilities(
      this.capabilities.getOwnState().upgrades,
      (upgradeId) => this.warn(`Unknown upgrade installed: ${upgradeId}`)
    );
  }

  /**
   * Write recomputed capacities to the ship after its upgrades change,
   * announcing each capacity that moved.
   */
  applyCapabilities() {
    const ship = this.capabilities.getOwnState();
    const capabilities = this.calculateShipCapabilities();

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
        this.updateFuel(capabilities.fuelCapacity);
      }
    }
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
   * @returns {CargoStack[]}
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
   * announced. Throws, writing nothing, on a stack the loader would reject.
   *
   * @param {CargoStack[]} newHiddenCargo - Replacement hidden hold; its stacks may
   *   be read-only views
   */
  updateHiddenCargo(newHiddenCargo) {
    refuseUnloadableStacks(newHiddenCargo, 'hiddenCargo');
    const hold = newHiddenCargo.map((stack) => ({ ...stack }));
    this.capabilities.getOwnState().hiddenCargo = hold;
    this.capabilities.emit(EVENT_NAMES.HIDDEN_CARGO_CHANGED, hold);
    this.capabilities.markDirty();
  }

  // Works on copies of both holds and their stacks, so neither the holds in
  // state nor any announced hold is edited.
  /**
   * @param {CargoStack[]} fromHold
   * @param {CargoStack[]} toHold
   * @param {number} index
   * @param {number} qty
   */
  _transfer(fromHold, toHold, index, qty) {
    const from = fromHold.map((s) => ({ ...s }));
    const to = toHold.map((s) => ({ ...s }));
    const moved = from[index];
    if (!moved) throw new Error(`No cargo stack at index ${index}`);
    moved.qty -= qty;
    if (moved.qty <= 0) {
      from.splice(index, 1);
    }
    // Stacks with matching good, buyPrice, missionId and buySystem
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
      return { valid: false, ...refusal('game.trade.invalidStack') };
    }

    if (!isPositiveWholeNumber(qty)) {
      return { valid: false, ...refusal('game.trade.invalidQuantity') };
    }

    const cargoStack = ship.cargo[cargoIndex];
    if (qty > cargoStack.qty) {
      return { valid: false, ...refusal('game.ship.cargo.notEnoughInCargo') };
    }

    if (qty > this.getHiddenCargoRemaining()) {
      return { valid: false, ...refusal('game.ship.cargo.noHiddenSpace') };
    }

    return { valid: true, reason: null };
  }

  /**
   * Move cargo from regular cargo to hidden cargo
   *
   * @param {number} cargoIndex - Index of the stack in regular cargo
   * @param {number} qty - Quantity to move
   * @returns {{ success: boolean, reason: string|null }}
   */
  moveToHiddenCargo(cargoIndex, qty) {
    const validation = this.validateMoveToHidden(cargoIndex, qty);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const ship = this.capabilities.getOwnState();

    const { from, to } = this._transfer(
      ship.cargo,
      ship.hiddenCargo,
      cargoIndex,
      qty
    );
    // Check the second hold now: if it were refused after the first write,
    // the moved units would be in neither hold
    refuseUnloadableStacks(to, 'hiddenCargo');
    this.updateCargo(from);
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
      return { valid: false, ...refusal('game.trade.invalidStack') };
    }

    if (!isPositiveWholeNumber(qty)) {
      return { valid: false, ...refusal('game.trade.invalidQuantity') };
    }

    const hiddenStack = ship.hiddenCargo[hiddenIndex];
    if (qty > hiddenStack.qty) {
      return { valid: false, ...refusal('game.ship.cargo.notEnoughInHidden') };
    }

    // Passengers take hold space too
    if (qty > this.getCargoRemaining()) {
      return { valid: false, ...refusal('game.ship.cargo.noRegularSpace') };
    }

    return { valid: true, reason: null };
  }

  /**
   * Move cargo from hidden cargo to regular cargo
   *
   * @param {number} hiddenIndex - Index of the stack in hidden cargo
   * @param {number} qty - Quantity to move
   * @returns {{ success: boolean, reason: string|null }}
   */
  moveToRegularCargo(hiddenIndex, qty) {
    const validation = this.validateMoveToRegular(hiddenIndex, qty);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const ship = this.capabilities.getOwnState();

    const { from, to } = this._transfer(
      ship.hiddenCargo,
      ship.cargo,
      hiddenIndex,
      qty
    );
    // Check the second hold now: if it were refused after the first write,
    // the moved units would be in neither hold
    refuseUnloadableStacks(to, 'cargo');
    this.updateHiddenCargo(from);
    this.updateCargo(to);

    // Persist immediately - cargo changes should be saved
    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Throw cargo out of the airlock. Mission cargo is refused: abandoning
   * the mission is what removes it and applies its penalties.
   *
   * @param {{stackIndex: number, qty: number, hidden?: boolean}} args
   * @returns {{success: boolean, reason: string|null}}
   */
  jettisonCargo({ stackIndex, qty, hidden = false }) {
    const ship = this.capabilities.getOwnState();
    const hold = hidden ? ship.hiddenCargo : ship.cargo;
    const stack = Number.isInteger(stackIndex) ? hold[stackIndex] : undefined;

    if (!stack) {
      return { success: false, ...refusal('game.trade.invalidStack') };
    }
    if (stack.missionId) {
      return { success: false, ...refusal('game.ship.cargo.abandonMission') };
    }
    if (!isPositiveWholeNumber(qty)) {
      return { success: false, ...refusal('game.trade.invalidQuantity') };
    }
    if (qty > stack.qty) {
      return { success: false, ...refusal('game.trade.notEnoughInStack') };
    }

    const remaining = TradingSystem.removeFromCargoStack(hold, stackIndex, qty);
    if (hidden) {
      this.updateHiddenCargo(remaining);
    } else {
      this.updateCargo(remaining);
    }
    this.capabilities.markDirty();
    return { success: true, reason: null };
  }

  /**
   * Add cargo to a cargo array with proper stacking
   *
   * Edits cargoArray and its stacks in place, so pass a copy of a hold, never
   * the hold in state: subscribers keep the hold they were announced.
   *
   * @param {CargoStack[]} cargoArray - Target cargo array
   * @param {Omit<CargoStack, 'qty'>} sourceStack - Source cargo stack; its
   *   qty, if any, is ignored
   * @param {number} qty - Quantity to add
   */
  addToCargoArray(cargoArray, sourceStack, qty) {
    // Match buySystem too, so goods bought at a trade NPC's station can't
    // join an imported stack and earn the import bonus
    const existing = cargoArray.find(
      (stack) =>
        stack.good === sourceStack.good &&
        stack.buyPrice === sourceStack.buyPrice &&
        stack.missionId === sourceStack.missionId &&
        stack.buySystem === sourceStack.buySystem
    );

    if (existing) {
      existing.qty += qty;
    } else {
      // Create new stack
      // Spread so missionId survives; dropping it turns mission cargo into
      // unpriced "sellable" goods (issue #57)
      cargoArray.push({ ...sourceStack, qty });
    }
  }

  /**
   * @param {string} goodType
   * @param {number} quantity
   * @returns {{success: boolean, reason?: string}}
   */
  removeCargoForMission(goodType, quantity) {
    const ship = this.capabilities.getOwnState();
    // A stack tagged with a missionId belongs to that job; taking from it
    // fails the job for lost cargo.
    const isOwnStack = (/** @type {CargoStack} */ c) =>
      c.good === goodType && !c.missionId;
    const relevantStacks = ship.cargo.filter(isOwnStack);
    const totalAvailable = relevantStacks.reduce((sum, c) => sum + c.qty, 0);

    if (totalAvailable < quantity) {
      // Mid-sentence, so lower case: "Not enough ore."
      const good = goodName(goodType).toLocaleLowerCase(getLocale());
      return {
        success: false,
        ...refusal('game.ship.cargo.notEnoughGood', { good }),
      };
    }

    const cargo = ship.cargo.map((s) => ({ ...s }));
    let remaining = quantity;
    for (let i = cargo.length - 1; i >= 0 && remaining > 0; i--) {
      const stack = /** @type {CargoStack} */ (cargo[i]);
      if (isOwnStack(stack)) {
        const removeFromStack = Math.min(stack.qty, remaining);
        stack.qty -= removeFromStack;
        remaining -= removeFromStack;
        if (stack.qty <= 0) {
          cargo.splice(i, 1);
        }
      }
    }

    this.updateCargo(cargo);
    this.capabilities.markDirty();
    return { success: true };
  }

  // ========================================================================
  // FUEL AND CARGO
  // ========================================================================

  /**
   * Calculate total cargo space used (trade cargo + passenger space)
   * @returns {number} Total cargo units used
   */
  getCargoUsed() {
    const tradeCargo = this.getTradeCargoUsed();
    const passengerSpace = this.getPassengerCargoUsed();
    return tradeCargo + passengerSpace;
  }

  /**
   * Calculate cargo space used by trade goods only (for pirate tribute calculations)
   * @returns {number} Trade cargo units used
   */
  getTradeCargoUsed() {
    return tradeCargoUsed(this.capabilities.getOwnState().cargo);
  }

  /**
   * Calculate cargo space consumed by active passenger missions
   * @returns {number} Passenger cargo units used
   */
  getPassengerCargoUsed() {
    return passengerCargoUsed(this.capabilities.getActiveMissions());
  }

  /**
   * Calculate remaining cargo space
   * @returns {number} Available cargo units
   */
  getCargoRemaining() {
    return this.capabilities.getOwnState().cargoCapacity - this.getCargoUsed();
  }

  /**
   * Update ship fuel with validation, emit the event and mark the save dirty
   * @param {number} newFuel - New fuel in units
   */
  updateFuel(newFuel) {
    const maxFuel = this.getFuelCapacity();

    // Negated so NaN, which fails every comparison, is rejected too
    if (!(newFuel >= SHIP_CONFIG.CONDITION_BOUNDS.MIN && newFuel <= maxFuel)) {
      throw new Error(
        `Invalid fuel value: ${newFuel}. Fuel must be between ${SHIP_CONFIG.CONDITION_BOUNDS.MIN} and ${maxFuel}.`
      );
    }

    this.capabilities.getOwnState().fuel = newFuel;
    this.capabilities.emit(EVENT_NAMES.FUEL_CHANGED, newFuel);
    this.capabilities.markDirty();
  }

  /**
   * Stores a copy of each stack in `newCargo` as the hold and announces it.
   * Throws, writing nothing, on a stack the loader would reject.
   * @param {import('@game/state/game-state').CargoStack[]} newCargo - New cargo array; its stacks may be read-only views
   */
  updateCargo(newCargo) {
    refuseUnloadableStacks(newCargo, 'cargo');
    const hold = newCargo.map((stack) => ({ ...stack }));
    this.capabilities.getOwnState().cargo = hold;
    this.capabilities.emit(EVENT_NAMES.CARGO_CHANGED, hold);
    this.capabilities.markDirty();
  }

  /**
   * Set fuel directly (dev mode only)
   * @param {number} amount - New fuel in units
   */
  setFuel(amount) {
    this.updateFuel(amount);
  }
}
