/**
 * @fileoverview The colour class for a ship condition on every screen, and the
 * rounded percentage the encounter panels show. Other screens round it
 * themselves.
 */

import { CONDITION_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

/**
 * The CSS class for a ship condition. It judges the whole percentage the player
 * sees, so two gauges with the same reading never differ in colour.
 *
 * @param {number} condition - Percentage, possibly fractional
 * @returns {'good'|'fair'|'poor'|'critical'}
 */
export function getConditionClass(condition) {
  const thresholds = CONDITION_DISPLAY_THRESHOLDS;
  const shown = conditionPercent(condition);
  if (shown >= thresholds.EXCELLENT) return 'good';
  if (shown >= thresholds.FAIR) return 'fair';
  if (shown >= thresholds.POOR) return 'poor';
  return 'critical';
}

/**
 * @param {number} condition - Percentage, possibly fractional
 * @returns {number}
 */
export function conditionPercent(condition) {
  return Math.round(condition);
}
