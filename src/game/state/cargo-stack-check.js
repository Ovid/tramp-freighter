/**
 * @fileoverview Checks one cargo stack against what the loader accepts. Both
 * loading and the code that writes a hold use it.
 */

import { keyOf } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';

/**
 * The rule a saved cargo stack must meet, shared by the loader and by every
 * cargo write. Reasons are English, for the log and bug reports.
 */

/**
 * @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack
 */

/**
 * Name what is wrong with one saved cargo stack, wherever it is held.
 *
 * @param {unknown} value - The stack as saved
 * @param {string} at - Its path in the save, for the reason
 * @returns {string|null} What is wrong, or null if the stack is valid
 */
export function findStackProblem(value, at) {
  if (typeof value !== 'object' || value === null) {
    return `${at} is not an object`;
  }
  const stack = /** @type {RawCargoStack} */ (value);
  if (!stack.good) return `${at}.good is missing`;
  // Every screen that shows the hold names its goods, and throws on one
  // without a name
  if (!Object.hasOwn(EN, keyOf('good', stack.good))) {
    return `${at}.good ${stack.good} is not a known good`;
  }
  if (typeof stack.qty !== 'number') return `${at}.qty is not a number`;
  // A negative stored qty would raise NPC storage room past its limit
  if (!Number.isInteger(stack.qty) || stack.qty < 0) {
    return `${at}.qty is not a whole number of units`;
  }

  // Accept both old and new field names for price
  const hasPrice =
    Number.isFinite(stack.buyPrice) || Number.isFinite(stack.purchasePrice);
  if (!hasPrice) return `${at} has no numeric buyPrice`;
  // The rename keeps a present buyPrice, so a numeric purchasePrice beside a
  // junk one would not replace it
  if (stack.buyPrice !== undefined && !Number.isFinite(stack.buyPrice)) {
    return `${at}.buyPrice is not a number`;
  }

  // Purchase metadata is optional - will be initialized if missing
  // Accept both old and new field names
  if (stack.buySystem !== undefined && !Number.isFinite(stack.buySystem)) {
    return `${at}.buySystem is not a number`;
  }
  if (
    stack.purchaseSystem !== undefined &&
    !Number.isFinite(stack.purchaseSystem)
  ) {
    return `${at}.purchaseSystem is not a number`;
  }
  if (stack.salvaged !== undefined && stack.salvaged !== true) {
    return `${at}.salvaged is not true`;
  }
  if (stack.buyDate !== undefined && !Number.isFinite(stack.buyDate)) {
    return `${at}.buyDate is not a number`;
  }
  if (stack.purchaseDay !== undefined && !Number.isFinite(stack.purchaseDay)) {
    return `${at}.purchaseDay is not a number`;
  }
  if (stack.missionId !== undefined && typeof stack.missionId !== 'string') {
    return `${at}.missionId is not a string`;
  }
  return null;
}

/**
 * Throws on a stack the loader would reject, so a caller's bug fails at the
 * write that caused it instead of making the next load refuse the save.
 *
 * @param {Array<{good: string, qty: number, buyPrice: number}>} hold
 * @param {string} holdName - Where the stacks are going, for the message
 */
export function refuseUnloadableStacks(hold, holdName) {
  hold.forEach((stack, i) => {
    const at = `${holdName}[${i}]`;
    // The loader also accepts the old purchasePrice name because it renames
    // it; a write skips that rename, and screens read buyPrice
    const problem = findStackProblem(stack, at);
    if (problem) throw new Error(`Refused cargo write: ${problem}`);
    if (!Number.isFinite(stack.buyPrice)) {
      throw new Error(`Refused cargo write: ${at} has no numeric buyPrice`);
    }
  });
}
