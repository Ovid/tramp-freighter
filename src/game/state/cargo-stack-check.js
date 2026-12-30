/**
 * @fileoverview The rule a saved cargo stack must meet, shared by the loader and
 * by every write to the ship's holds. Writes to an NPC's storage are not checked.
 */

import { keyOf } from '@i18n/index.js';
import EN from '@i18n/locales/en/index.js';

/** @typedef {import('@game/state/game-state').RawCargoStack} RawCargoStack */

/**
 * Returns what is wrong with one saved cargo stack, or null if it is valid.
 * The reason is in English, for the log and bug reports. A valid stack may
 * still use the older purchase* names, which loading renames after this check.
 *
 * @param {unknown} value
 * @param {string} at - The stack's path in the save, for the reason
 * @returns {string|null}
 */
export function findStackProblem(value, at) {
  if (typeof value !== 'object' || value === null) {
    return `${at} is not an object`;
  }
  const stack = /** @type {RawCargoStack} */ (value);
  if (!stack.good) return `${at}.good is missing`;
  // Every screen that shows the hold names its goods, and throws on one
  // without a name. A list of one name would read as that name in the key
  if (
    typeof stack.good !== 'string' ||
    !Object.hasOwn(EN, keyOf('good', stack.good))
  ) {
    return `${at}.good ${stack.good} is not a known good`;
  }
  if (typeof stack.qty !== 'number') return `${at}.qty is not a number`;
  // A negative stored qty would raise NPC storage room past its limit
  if (!Number.isInteger(stack.qty) || stack.qty < 0) {
    return `${at}.qty is not a whole number of units`;
  }

  const hasPrice =
    Number.isFinite(stack.buyPrice) || Number.isFinite(stack.purchasePrice);
  if (!hasPrice) return `${at} has no numeric buyPrice`;
  // The rename keeps a present buyPrice, so a numeric purchasePrice beside a
  // junk one would not replace it
  if (stack.buyPrice !== undefined && !Number.isFinite(stack.buyPrice)) {
    return `${at}.buyPrice is not a number`;
  }

  // Loading fills in purchase metadata that is missing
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
    const problem = findStackProblem(stack, at);
    if (problem) throw new Error(`Refused cargo write: ${problem}`);
    // findStackProblem accepts the old purchasePrice name, but a write skips
    // the loader's rename and screens read buyPrice
    if (!Number.isFinite(stack.buyPrice)) {
      throw new Error(`Refused cargo write: ${at} has no numeric buyPrice`);
    }
  });
}
