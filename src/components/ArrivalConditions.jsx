/**
 * @fileoverview The ship's condition now and at the end of a jump, one line
 * for each system.
 */

import { REPAIR_CONFIG } from '@game/constants/ship.js';
import { useT } from '@hooks/useLocale.js';

import styles from './ArrivalConditions.module.css';

/**
 * @param {Object} props
 * @param {import('@game/state/game-state').JumpForecast} props.forecast
 * @param {boolean} [props.criticalOnly]
 */
export function ArrivalConditions({ forecast, criticalOnly = false }) {
  const t = useT();
  return REPAIR_CONFIG.SYSTEMS.filter(
    (id) => !criticalOnly || forecast.systems[id].critical
  ).map((id) => {
    const { now, after, critical } = forecast.systems[id];
    const values = { system: t(`repair.system.${id}`), now, after };
    return critical ? (
      <div key={id} className={styles.critical}>
        <span aria-hidden="true">⚠ </span>
        {t('navigation.systemPanel.arrivalCritical', values)}
      </div>
    ) : (
      <div key={id}>{t('navigation.systemPanel.arrivalCondition', values)}</div>
    );
  });
}
