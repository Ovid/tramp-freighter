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
 * Returns the per-unit margin of selling a cargo stack at `currentPrice`.
 * A missing buyPrice counts as 0, as in cargoValue, and a zero buyPrice
 * (salvage) gives a null percentage.
 *
 * @param {Object} stack - The cargo stack
 * @param {number} currentPrice - The current sell price
 * @returns {{margin: number, percentage: number|null,
 *   direction: string}}
 */
export function calculateProfit(stack, currentPrice) {
  if (!stack || !currentPrice) {
    return { margin: 0, percentage: 0, direction: 'neutral' };
  }

  const buyPrice = stack.buyPrice ?? 0;
  const margin = currentPrice - buyPrice;
  const percentage = buyPrice ? Math.round((margin / buyPrice) * 100) : null;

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
    const percent =
      profit.percentage === null ? '' : ` (+${profit.percentage}%)`;
    return `Sell at: ${currentPrice} ₡/unit | Profit: +${profit.margin} ₡/unit${percent}`;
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
/**
 * How long an economic event has left, for display.
 *
 * @param {{endDay: number}|null} event
 * @param {number} currentDay
 * @returns {string|null} null when there is no event or it has ended
 */
export function eventTimeLeft(event, currentDay) {
  if (!event) return null;
  const daysLeft = event.endDay - currentDay;
  if (daysLeft < 0) return null;
  if (daysLeft === 0) return 'Final day';
  return `${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining`;
}

export { formatCargoAge } from '@features/cargo/cargoUtils';
