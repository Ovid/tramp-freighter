/**
 * @fileoverview Describes a job's route on the job board, and warns when its
 * deadline is tight or out of reach.
 */

import { MISSION_CONFIG } from '@game/constants/missions.js';
import { t } from '@i18n/index.js';

/**
 * Format route indicator data into a human-readable string.
 *
 * @param {{ hops: number, totalDays: number } | null} routeData - From game.getRouteIndicator
 * @returns {string} Formatted route string, or empty string if no data
 */
export function formatRouteIndicator(routeData) {
  if (!routeData) return '';

  if (routeData.hops === 1) {
    return t('jobs.route.direct');
  }

  return t('jobs.route.multi', {
    hops: routeData.hops,
    days: routeData.totalDays,
  });
}

/**
 * Determine whether a mission's deadline is feasible given the estimated
 * travel time. Returns a warning object for display, or null when the
 * deadline is comfortably reachable.
 *
 * @param {number|undefined} totalDays - Estimated travel days from game.getRouteIndicator
 * @param {number|undefined} deadline - Mission deadline in days
 * @param {number} [threshold] - Ratio above which the deadline is considered tight
 * @returns {{ level: string, text: string } | null}
 */
export function getFeasibilityWarning(
  totalDays,
  deadline,
  threshold = MISSION_CONFIG.FEASIBILITY_WARNING_THRESHOLD
) {
  if (!totalDays || !deadline) return null;

  const ratio = totalDays / deadline;

  if (ratio >= 1.0)
    return { level: 'impossible', text: t('jobs.feasibility.impossible') };
  if (ratio > threshold)
    return { level: 'tight', text: t('jobs.feasibility.tight') };

  return null;
}
