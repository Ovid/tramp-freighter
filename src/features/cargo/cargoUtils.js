/**
 * Cargo utility functions
 *
 * Pure utility functions for cargo-related calculations and formatting.
 * These functions are separated from the CargoManifestPanel component
 * to maintain testability and reusability.
 *
 * Architecture: react-migration
 * Validates: Requirements 15.5
 */

import { formatCredits } from '@game/utils/string-utils.js';

/**
 * Format the age of cargo purchase
 *
 * @param {number} currentDay - Current game day
 * @param {number} purchaseDay - Day when cargo was purchased
 * @returns {string} Formatted age text (e.g., "today", "1 day ago", "5 days ago")
 */
export function formatCargoAge(currentDay, purchaseDay) {
  if (purchaseDay === undefined || currentDay === undefined) {
    return '';
  }

  const daysSincePurchase = currentDay - purchaseDay;

  if (daysSincePurchase === 0) {
    return 'today';
  } else if (daysSincePurchase === 1) {
    return '1 day ago';
  } else {
    return `${daysSincePurchase} days ago`;
  }
}

/**
 * A stack's quantity and, for bought cargo, its purchase price. Job cargo was
 * never bought, so showing its placeholder price of 0 would mislead.
 *
 * @param {{qty: number, buyPrice?: number, missionId?: string}} stack
 * @returns {string} e.g. "Qty: 3 | Bought at: 10 ₡/unit"
 */
export function formatStackQtyAndPrice(stack) {
  if (stack.missionId) return `Qty: ${stack.qty}`;
  return `Qty: ${stack.qty} | Bought at: ${formatCredits(stack.buyPrice ?? 0)}/unit`;
}
