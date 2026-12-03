import { formatCredits } from '@game/utils/string-utils.js';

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
  if (costs.fuel) parts.push(`${costs.fuel}% fuel`);
  if (costs.days) {
    parts.push(`${costs.days} ${costs.days === 1 ? 'day' : 'days'}`);
  }
  return parts.join(' · ');
}
