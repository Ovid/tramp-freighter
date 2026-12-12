import { CONDITION_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

/**
 * Map a ship condition percentage to a CSS class name
 *
 * @param {number} condition - Condition percentage (0-100)
 * @returns {'good'|'fair'|'poor'|'critical'} CSS class name
 */
export function getConditionClass(condition) {
  const thresholds = CONDITION_DISPLAY_THRESHOLDS;
  if (condition >= thresholds.EXCELLENT) return 'good';
  if (condition >= thresholds.FAIR) return 'fair';
  if (condition >= thresholds.POOR) return 'poor';
  return 'critical';
}
