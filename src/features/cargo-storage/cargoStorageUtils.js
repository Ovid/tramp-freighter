/**
 * @fileoverview Pure helpers for the cargo storage picker. Quantities are kept
 * as { [stackIndex]: qty }, which is UI selection state, not game state.
 */

/** @typedef {import('@game/state/game-state').CargoStack} CargoStack */
/** @typedef {Record<number, number>} Quantities */

/** @param {readonly CargoStack[]} stacks */
export function totalUnits(stacks) {
  return stacks.reduce((total, stack) => total + stack.qty, 0);
}

/**
 * The room left, never negative: older saves can hold more than the cap, and
 * passengers can overfill a hold.
 *
 * @param {number} cap
 * @param {number} used
 */
export function remainingLimit(cap, used) {
  return Math.max(0, cap - used);
}

/** @param {Quantities} quantities */
export function selectedTotal(quantities) {
  return Object.values(quantities).reduce((total, qty) => total + qty, 0);
}

/**
 * The most this row can hold beside the other rows. Shared by + and Max, so the
 * total can never pass the limit.
 *
 * @param {CargoStack} stack
 * @param {number} rowIndex
 * @param {Quantities} quantities
 * @param {number} limit
 */
export function rowMax(stack, rowIndex, quantities, limit) {
  const otherRows = selectedTotal(quantities) - (quantities[rowIndex] ?? 0);
  return Math.max(0, Math.min(stack.qty, limit - otherRows));
}

/**
 * @param {Quantities} quantities
 * @param {number} rowIndex
 * @param {number} qty - Clamped to 0 through `max`
 * @param {number} max
 * @returns {Quantities}
 */
export function setRowQty(quantities, rowIndex, qty, max) {
  return { ...quantities, [rowIndex]: Math.min(Math.max(0, qty), max) };
}

/**
 * The rows with a quantity above zero, because the manager rejects a
 * quantity that isn't a positive integer.
 *
 * @param {Quantities} quantities
 */
export function buildSelections(quantities) {
  return Object.entries(quantities)
    .filter(([, qty]) => qty > 0)
    .map(([stackIndex, qty]) => ({ stackIndex: Number(stackIndex), qty }));
}
