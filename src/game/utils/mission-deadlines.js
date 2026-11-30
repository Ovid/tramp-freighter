/**
 * Partition active missions into expired and remaining.
 *
 * @param {Array} activeMissions - Active mission objects
 * @param {number} currentDay - Current game day
 * @returns {{ expired: Array, remaining: Array }}
 */
export function partitionExpiredMissions(activeMissions, currentDay) {
  const expired = [];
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
 * @param {Object} mission - Active mission
 * @param {number} currentDay - Current game day
 * @returns {number}
 */
export function daysUntilDeadline(mission, currentDay) {
  return Math.ceil(mission.deadlineDay - currentDay);
}
