/**
 * @fileoverview One ship-condition reading, shared by the encounter panels'
 * status grids.
 */

import { useT } from '@hooks/useLocale.js';

import {
  conditionPercent,
  getConditionClass,
} from '@components/condition-class.js';

/**
 * One ship condition in an encounter panel's status grid, as a rounded
 * percentage coloured by how worn it is.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - The panel's own module; needs `statusItem`, `statusLabel`, `statusValue` and the condition classes
 * @param {string} props.label
 * @param {number} props.value - Condition percentage
 * @param {import('react').ReactNode} [props.children] - Rendered after the value, such as what the condition means for the ship
 */
export function ConditionStatus({ styles, label, value, children }) {
  const t = useT();
  return (
    <div className={styles.statusItem}>
      <span className={styles.statusLabel}>{label}</span>
      <span
        className={`${styles.statusValue} ${styles[getConditionClass(value)]}`}
      >
        {t('common.percent', { value: conditionPercent(value) })}
      </span>
      {children}
    </div>
  );
}
