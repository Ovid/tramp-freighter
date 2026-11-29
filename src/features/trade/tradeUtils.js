/**
 * Trade utility functions - pure display calculations for the trade panel.
 *
 * Not for trade rules: whether a buy, sale or transfer is allowed is the
 * game's decision (TradingManager and ShipManager).
 *
 * Architecture: react-migration
 * Validates: Requirements 15.1, 15.5, 26.4
 */

/**
 * Calculates profit margin for a cargo stack
 *
 * @param {Object} stack - The cargo stack
 * @param {number} currentPrice - The current sell price
 * @returns {Object} Profit information with margin, percentage, and direction
 */
export function calculateProfit(stack, currentPrice) {
  if (!stack || !stack.buyPrice || !currentPrice) {
    return { margin: 0, percentage: 0, direction: 'neutral' };
  }

  const margin = currentPrice - stack.buyPrice;
  const percentage = Math.round((margin / stack.buyPrice) * 100);

  let direction = 'neutral';
  if (margin > 0) {
    direction = 'positive';
  } else if (margin < 0) {
    direction = 'negative';
  }

  return { margin, percentage, direction };
}

/**
 * Describe a cargo stack's sale price and profit for display
 *
 * Unpriced goods (e.g. untagged mission cargo from old saves) get a
 * "no market" message instead of "Sell at: undefined".
 *
 * @param {number|undefined} currentPrice - Local market price for the good
 * @param {Object} profit - Result of calculateProfit
 * @returns {string} Display text
 */
export function formatProfitText(currentPrice, profit) {
  if (!Number.isFinite(currentPrice)) return 'No market for this good';
  if (profit.direction === 'positive') {
    return `Sell at: ${currentPrice} ₡/unit | Profit: +${profit.margin} ₡/unit (+${profit.percentage}%)`;
  }
  if (profit.direction === 'negative') {
    return `Sell at: ${currentPrice} ₡/unit | Loss: ${profit.margin} ₡/unit (${profit.percentage}%)`;
  }
  return `Sell at: ${currentPrice} ₡/unit | Break even`;
}

/**
 * Formats the age of a cargo stack purchase
 *
 * @param {number} currentDay - The current game day
 * @param {number} buyDate - The day the cargo was purchased
 * @returns {string} Formatted age string
 */
// Re-export from canonical location to avoid breaking existing imports
export { formatCargoAge } from '@features/cargo/cargoUtils';
