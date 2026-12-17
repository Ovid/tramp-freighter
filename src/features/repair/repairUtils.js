import { t } from '@i18n/index.js';

/**
 * Get display name for a system type
 *
 * @param {string} systemType - One of: 'hull', 'engine', 'lifeSupport'
 * @returns {string} Display name
 */
export function getSystemName(systemType) {
  switch (systemType) {
    case 'hull':
      return t('repair.system.hull');
    case 'engine':
      return t('repair.system.engine');
    case 'lifeSupport':
      return t('repair.system.lifeSupport');
    default:
      return systemType.charAt(0).toUpperCase() + systemType.slice(1);
  }
}

/**
 * Get current condition value for a specific ship system
 *
 * @param {import('@game/state/game-state').ShipCondition} condition
 * @param {import('@game/state/game-state').ShipSystem} systemType
 * @returns {number} Current condition percentage
 */
export function getSystemCondition(condition, systemType) {
  return condition[systemType];
}
