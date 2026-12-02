/**
 * Partition active missions into expired and remaining.
 *
 * @template {{deadlineDay?: number}} M
 * @param {M[]} activeMissions - Active mission objects
 * @param {number} currentDay - Current game day
 * @returns {{ expired: M[], remaining: M[] }}
 */
export function partitionExpiredMissions(activeMissions, currentDay) {
  /** @type {M[]} */
  const expired = [];
  /** @type {M[]} */
  const remaining = [];

  for (const mission of activeMissions) {
    if (mission.deadlineDay !== undefined && currentDay > mission.deadlineDay) {
      expired.push(mission);
    } else {
      remaining.push(mission);
    }
  }

  return { expired, remaining };
}

/**
 * Whole days left before a mission's deadline. The mission is valid through
 * its deadline day, so 0 means due today and only a negative value is late.
 *
 * @param {{deadlineDay: number}} mission - Active mission
 * @param {number} currentDay - Current game day
 * @returns {number}
 */
export function daysUntilDeadline(mission, currentDay) {
  return Math.ceil(mission.deadlineDay - currentDay);
}
