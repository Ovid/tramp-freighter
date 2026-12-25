/**
 * @fileoverview Describes a job's route on the job board, and warns when its
 * deadline is tight or out of reach.
 */

import { MISSION_CONFIG } from '@game/constants/missions.js';
import { t } from '@i18n/index.js';

/**
 * Returns the board's line about a job's route, or '' when the route is
 * unknown.
 *
 * @param {{ hops: number, totalDays: number } | null} routeData - From game.getRouteIndicator
 * @returns {string}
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
 * Returns null when the deadline is comfortably reachable, or when the travel
 * time or the deadline is unknown. A trip that takes the whole deadline arrives
 * on time, so it counts as tight.
 *
 * @param {number|undefined} totalDays - From game.getRouteIndicator
 * @param {number|undefined} deadline - In days
 * @param {number} [threshold] - Share of the deadline a trip can take before it counts as tight
 * @returns {{ level: string, text: string } | null}
 */
export function getFeasibilityWarning(
  totalDays,
  deadline,
  threshold = MISSION_CONFIG.FEASIBILITY_WARNING_THRESHOLD
) {
  if (!totalDays || !deadline) return null;

  const ratio = totalDays / deadline;

  if (ratio > 1)
    return { level: 'impossible', text: t('jobs.feasibility.impossible') };
  if (ratio > threshold)
    return { level: 'tight', text: t('jobs.feasibility.tight') };

  return null;
}
