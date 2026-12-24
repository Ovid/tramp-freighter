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

/** @extends {BaseManager<ShipCapabilities>} */
export class ShipManager extends BaseManager {
  /**
   * Returns the ids of a new ship's quirks, picked at random without repeats.
   *
   * @param {() => number} rng - Default: a fixed seed, so every call that omits
   *   it gives the same quirks
   * @returns {string[]}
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
   * Returns `baseValue` multiplied by each quirk's modifier for `attribute`;
   * quirks without one change nothing. Throws on an unknown quirk ID, which
   * means corrupt state.
   *
   * @param {number} baseValue
   * @param {string} attribute - A SHIP_EFFECTS key whose rule is multiply
   * @param {string[]} quirks - Quirk IDs
   * @returns {number}
   */
  applyQuirkModifiers(baseValue, attribute, quirks) {
    for (const quirkId of quirks) {
      if (!QUIRKS[quirkId]) {
        throw new Error(
          `Invalid quirk ID: ${quirkId} not found in SHIP_CONFIG.QUIRKS`
        );
      }
    }
    return baseValue * getShipEffect(attribute, quirks);
  }

  /**
   * @param {string} quirkId
   * @returns {QuirkDefinition|null} Null for an unknown ID
   */
  getQuirkDefinition(quirkId) {
    return QUIRKS[quirkId] || null;
  }

  /**
   * For the dev admin panel only. Refuses an unknown or already installed
   * quirk.
   *
   * @param {string} quirkId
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
   * For the dev admin panel only.
   *
   * @param {string} quirkId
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
   * Returns the definition of a shop or quest-only upgrade, or null for an
   * unknown ID.
   *
   * @param {string} upgradeId
   * @returns {import('@game/state/game-state').UpgradeDefinition|null}
   */
  getUpgradeDefinition(upgradeId) {
    return getUpgradeDefinition(upgradeId);
  }

  /**
   * Installs a shop or quest-only upgrade without charging for it. Refuses an
   * unknown or already installed one.
   *
   * @param {string} upgradeId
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
   * For the dev admin panel only.
   *
   * @param {string} upgradeId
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
   * @param {string} newName - Stored as sanitizeShipName cleans it
   */
  updateShipName(newName) {
    const sanitized = sanitizeShipName(newName);
    const ship = this.capabilities.getOwnState();
    ship.name = sanitized;
    this.capabilities.emit(EVENT_NAMES.SHIP_NAME_CHANGED, sanitized);
    this.capabilities.markDirty();
  }

  /**
   * Sets the ship's condition, clamping each value to CONDITION_BOUNDS. Every
   * call emits a CONDITION_WARNING for each system below its threshold, not
   * only the call that crosses it.
   *
   * @param {number} hull
   * @param {number} engine
   * @param {number} lifeSupport
   */
  updateShipCondition(hull, engine, lifeSupport) {
    const ship = this.capabilities.getOwnState();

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

    const warnings = this.checkConditionWarnings();
    if (warnings.length > 0) {
      warnings.forEach((warning) => {
        this.capabilities.emit(EVENT_NAMES.CONDITION_WARNING, warning);
      });
    }
    this.capabilities.markDirty();
  }

  /** @returns {import('@game/state/game-state').ShipCondition} */
  getShipCondition() {
    const ship = this.capabilities.getOwnState();
    return {
      hull: ship.hull,
      engine: ship.engine,
      lifeSupport: ship.lifeSupport,
    };
  }

  /**
   * Returns a warning, worded in the active language, for each system below its
   * threshold.
   * @returns {ConditionWarning[]}
   */
  checkConditionWarnings() {
    const condition = this.getShipCondition();
    if (!condition) return [];

    /** @type {ConditionWarning[]} */
    const warnings = [];

    if (condition.hull < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.HULL) {
      warnings.push({
        system: 'hull',
        message: t('game.ship.warning.hull'),
        severity: 'warning',
      });
    }

    if (condition.engine < SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS.ENGINE) {
      warnings.push({
        system: 'engine',
        message: t('game.ship.warning.engine'),
        severity: 'warning',
      });
    }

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
   * Returns whether purchaseUpgrade would accept `upgradeId`, and why not. A
   * quest-only upgrade counts as unknown.
   *
   * @param {string} upgradeId
   * @returns {{ valid: boolean, reason: string|null }}
   */
  validateUpgradePurchase(upgradeId) {
    const ship = this.capabilities.getOwnState();
    const upgrade = UPGRADES[upgradeId];

    if (!upgrade) {
      return { valid: false, ...refusal('game.ship.upgrade.unknown') };
    }

    if (ship.upgrades.includes(upgradeId)) {
      return { valid: false, ...refusal('game.ship.upgrade.installed') };
    }

    if (this.capabilities.getCredits() < upgrade.cost) {
      return { valid: false, ...refusal('game.trade.insufficientCredits') };
    }

    return { valid: true, reason: '' };
  }

  /**
   * @param {string} upgradeId
   * @returns {{ success: boolean, reason: string|null }}
   */
  purchaseUpgrade(upgradeId) {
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

    this.capabilities.updateCredits(
      this.capabilities.getCredits() - upgrade.cost
    );

    ship.upgrades.push(upgradeId);
    this.commitUpgradeChange();

    return { success: true, reason: '' };
  }

  /**
   * Returns the ship's base capacities and wear rates with its upgrades
   * applied. Logs and skips an unknown upgrade.
   * @returns {ReturnType<typeof computeShipCapabilities>}
   */
  calculateShipCapabilities() {
    return computeShipCapabilities(
      this.capabilities.getOwnState().upgrades,
      (upgradeId) => this.warn(`Unknown upgrade installed: ${upgradeId}`)
    );
  }

  /**
   * Writes recomputed capacities to the ship after its upgrades change, and
   * lowers fuel to fit. Announces a changed cargo or fuel capacity, but not a
   * changed hidden one.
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
      if (ship.fuel > capabilities.fuelCapacity) {
        this.updateFuel(capabilities.fuelCapacity);
      }
    }
  }

  /**
   * Returns the capacity the installed upgrades give. ship.fuelCapacity is a
   * copy for EVENT_STATE_MAP to read.
   *
   * @returns {number}
   */
  getFuelCapacity() {
    const capabilities = this.calculateShipCapabilities();
    return capabilities.fuelCapacity;
  }

  /**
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
   * Replaces the hidden hold with copies of the stacks given, and announces it.
   * Every write to the hidden hold goes through here and none edits the hold in
   * state, so an announced hold stays as it was announced. Throws, writing
   * nothing, on a stack the loader would reject.
   *
   * @param {CargoStack[]} newHiddenCargo - Its stacks may be read-only views
   */
  updateHiddenCargo(newHiddenCargo) {
    refuseUnloadableStacks(newHiddenCargo, 'hiddenCargo');
    const hold = newHiddenCargo.map((stack) => ({ ...stack }));
    this.capabilities.getOwnState().hiddenCargo = hold;
    this.capabilities.emit(EVENT_NAMES.HIDDEN_CARGO_CHANGED, hold);
    this.capabilities.markDirty();
  }

  // Works on copies, so neither the holds in state nor any announced hold is
  // edited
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
    this.addToCargoArray(to, moved, qty);
    return { from, to };
  }

  /**
   * Returns the hidden hold's free units.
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
   * Returns the hidden hold's size in units, from the installed upgrades.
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
   * @param {number} qty
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateMoveToHidden(cargoIndex, qty) {
    const ship = this.capabilities.getOwnState();

    // By index, not good name: stacks can share a good, as two jobs' cargo does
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
   * @param {number} cargoIndex - Index of the stack in regular cargo
   * @param {number} qty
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
    // Checked before the first write, because a refusal after it would leave the
    // moved units in neither hold
    refuseUnloadableStacks(to, 'hiddenCargo');
    this.updateCargo(from);
    this.updateHiddenCargo(to);

    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Returns whether moveToRegularCargo would accept these arguments, and why
   * not.
   *
   * @param {number} hiddenIndex - Index of the stack in hidden cargo
   * @param {number} qty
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

    if (qty > this.getCargoRemaining()) {
      return { valid: false, ...refusal('game.ship.cargo.noRegularSpace') };
    }

    return { valid: true, reason: null };
  }

  /**
   * @param {number} hiddenIndex - Index of the stack in hidden cargo
   * @param {number} qty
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
    // Before the first write, as in moveToHiddenCargo
    refuseUnloadableStacks(to, 'cargo');
    this.updateHiddenCargo(from);
    this.updateCargo(to);

    this.capabilities.markDirty();

    return { success: true, reason: '' };
  }

  /**
   * Throws cargo out of the airlock, or changes nothing and says why not.
   * Mission cargo is refused: abandoning the mission is what removes it and
   * applies its penalties.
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
   * Adds `qty` units to `cargoArray`, joining a stack from the same good, price,
   * mission, and origin.
   *
   * Edits cargoArray and its stacks in place, so pass a copy of a hold, never
   * the hold in state: subscribers keep the hold they were announced.
   *
   * @param {CargoStack[]} cargoArray
   * @param {Omit<CargoStack, 'qty'>} sourceStack - Its qty, if any, is ignored
   * @param {number} qty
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
      // Spread so missionId survives; dropping it turns mission cargo into
      // unpriced "sellable" goods
      cargoArray.push({ ...sourceStack, qty });
    }
  }

  /**
   * Removes the units from the regular hold, last stacks first, or changes
   * nothing and says why not. Cargo tagged with a job neither counts nor goes.
   *
   * @param {string} goodType
   * @param {number} quantity
   * @returns {{success: boolean, reason?: string}}
   */
  removeCargoForMission(goodType, quantity) {
    const ship = this.capabilities.getOwnState();
    // A stack tagged with a missionId belongs to that job, and taking from it
    // fails the job for lost cargo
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

  /**
   * Returns the units trade cargo and passengers take together.
   * @returns {number}
   */
  getCargoUsed() {
    const tradeCargo = this.getTradeCargoUsed();
    const passengerSpace = this.getPassengerCargoUsed();
    return tradeCargo + passengerSpace;
  }

  /**
   * Returns the units trade cargo takes, without passengers.
   * @returns {number}
   */
  getTradeCargoUsed() {
    return tradeCargoUsed(this.capabilities.getOwnState().cargo);
  }

  /**
   * Returns the units the passengers of active missions take.
   * @returns {number}
   */
  getPassengerCargoUsed() {
    return passengerCargoUsed(this.capabilities.getActiveMissions());
  }

  /**
   * Returns the hold's free units, after trade cargo and passengers. Negative
   * when an upgrade has shrunk the hold below what it carries.
   * @returns {number}
   */
  getCargoRemaining() {
    return this.capabilities.getOwnState().cargoCapacity - this.getCargoUsed();
  }

  /**
   * Sets the ship's fuel and announces it. Throws on a value outside 0 to
   * getFuelCapacity().
   * @param {number} newFuel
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
   * @param {import('@game/state/game-state').CargoStack[]} newCargo - Its stacks may be read-only views
   */
  updateCargo(newCargo) {
    refuseUnloadableStacks(newCargo, 'cargo');
    const hold = newCargo.map((stack) => ({ ...stack }));
    this.capabilities.getOwnState().cargo = hold;
    this.capabilities.emit(EVENT_NAMES.CARGO_CHANGED, hold);
    this.capabilities.markDirty();
  }

  /**
   * For dev mode only.
   * @param {number} amount
   */
  setFuel(amount) {
    this.updateFuel(amount);
  }
}
