import { getConditionClass } from '@components/condition-class.js';

/**
 * One ship condition in an encounter panel's status grid, as a rounded
 * percentage coloured by how worn it is. A missing condition shows as 100%.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - The panel's own module; needs `statusItem`, `statusLabel`, `statusValue` and the condition classes
 * @param {string} props.label
 * @param {number} props.value - Condition percentage
 * @param {import('react').ReactNode} [props.children] - Rendered after the value, such as what the condition means for the ship
 */
export function ConditionStatus({ styles, label, value, children }) {
  return (
    <div className={styles.statusItem}>
      <span className={styles.statusLabel}>{label}</span>
      <span
        className={`${styles.statusValue} ${styles[getConditionClass(value)]}`}
      >
        {Math.round(value ?? 100)}%
      </span>
      {children}
    </div>
  );
}
