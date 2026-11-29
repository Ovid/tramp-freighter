/**
 * Get display name for a system type
 *
 * @param {string} systemType - One of: 'hull', 'engine', 'lifeSupport'
 * @returns {string} Display name
 */
export function getSystemName(systemType) {
  switch (systemType) {
    case 'hull':
      return 'Hull';
    case 'engine':
      return 'Engine';
    case 'lifeSupport':
      return 'Life Support';
    default:
      return systemType.charAt(0).toUpperCase() + systemType.slice(1);
  }
}

/**
 * Get current condition value for a specific ship system
 *
 * @param {Object} condition - Ship condition object with hull, engine, lifeSupport
 * @param {string} systemType - One of: 'hull', 'engine', 'lifeSupport'
 * @returns {number} Current condition percentage
 */
export function getSystemCondition(condition, systemType) {
  switch (systemType) {
    case 'hull':
      return condition.hull;
    case 'engine':
      return condition.engine;
    case 'lifeSupport':
      return condition.lifeSupport;
    default:
      return 0;
  }
}
