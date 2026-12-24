/**
 * @fileoverview Pure display calculations for the trade panel. Not for trade
 * rules: whether a buy, sale, or transfer is allowed is the game's decision
 * (TradingManager and ShipManager).
 */

import { formatCredits, toPercent } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

/**
 * @typedef {{margin: number, percentage: number|null,
 *   direction: 'positive'|'negative'|'neutral'}} Profit
 */

/**
 * Returns the per-unit margin of selling a cargo stack at `currentPrice`.
 * A missing buyPrice counts as 0, as in cargoValue, and a zero buyPrice
 * (salvage) gives a null percentage. With no price, the profit is zero and
 * neutral, not a loss.
 *
 * @param {import('@game/state/game-state').CargoStack} stack
 * @param {number|undefined} currentPrice
 * @returns {Profit}
 */
export function calculateProfit(stack, currentPrice) {
  if (!stack || !currentPrice) {
    return { margin: 0, percentage: 0, direction: 'neutral' };
  }

  const buyPrice = stack.buyPrice ?? 0;
  const margin = currentPrice - buyPrice;
  const percentage = buyPrice ? toPercent(margin / buyPrice) : null;

  /** @type {Profit['direction']} */
  let direction = 'neutral';
  if (margin > 0) {
    direction = 'positive';
  } else if (margin < 0) {
    direction = 'negative';
  }

  return { margin, percentage, direction };
}

/**
 * Returns a cargo stack's sale price and profit as display text, or a
 * "no market" message for a good with no price, such as untagged mission
 * cargo from old saves.
 *
 * @param {number|undefined} currentPrice
 * @param {Profit} profit
 * @returns {string}
 */
export function formatProfitText(currentPrice, profit) {
  if (typeof currentPrice !== 'number' || !Number.isFinite(currentPrice))
    return t('trade.profit.noMarket');
  const price = formatCredits(currentPrice);
  if (profit.direction === 'positive') {
    const margin = formatCredits(profit.margin);
    return profit.percentage === null
      ? t('trade.profit.gain', { price, margin })
      : t('trade.profit.gainPercent', {
          price,
          margin,
          percent: profit.percentage,
        });
  }
  if (profit.direction === 'negative') {
    return t('trade.profit.loss', {
      price,
      loss: formatCredits(Math.abs(profit.margin)),
      percent: profit.percentage,
    });
  }
  return t('trade.profit.breakEven', { price });
}

export { formatCargoAge } from '@features/cargo/cargoUtils';
