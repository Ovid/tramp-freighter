/**
 * @fileoverview The colour class for a ship condition on every screen, and the
 * rounded percentage the encounter panels show. Other screens round it
 * themselves.
 */

import { CONDITION_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

/**
 * Map a ship condition percentage to a CSS class name. It judges the whole
 * percentage the player sees, so two gauges reading 75% never differ in colour.
 *
 * @param {number} condition - Condition percentage (0-100)
 * @returns {'good'|'fair'|'poor'|'critical'} CSS class name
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
 * A ship condition as the whole percentage the panels show
 *
 * @param {number} condition - Condition percentage, possibly fractional
 * @returns {number}
 */
export function conditionPercent(condition) {
  return Math.round(condition);
}
