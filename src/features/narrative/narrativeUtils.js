/** @fileoverview Formats what a story choice costs. */

import { formatCredits, pluralizeDays } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

/**
 * The tag a narrative choice button shows for what it costs. Only costs the
 * player pays from their own resources are shown; a satisfaction cost is
 * reported by its own toast.
 *
 * @param {import('@game/state/game-state').OutcomeCosts} [costs] - A
 *   choice's `effects.costs`
 * @returns {string} '' when nothing is shown
 */
export function formatChoiceCosts(costs) {
  if (!costs) return '';
  const parts = [];
  if (costs.credits) parts.push(formatCredits(costs.credits));
  if (costs.fuel) parts.push(t('app.narrative.fuelCost', { fuel: costs.fuel }));
  if (costs.days) parts.push(pluralizeDays(costs.days));
  if (parts.length === 0) return '';
  return parts.reduce((first, next) =>
    t('app.narrative.costJoin', { first, next })
  );
}
