/**
 * @fileoverview The repeated parts of an encounter option card. Each takes the
 * panel's own CSS Module as `styles`, so every panel keeps its own look; the
 * encounter panels don't share these styles.
 */

/**
 * The option's name and, beside it, what kind of option it is.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - Needs `optionHeader`, `optionName` and `optionType`
 * @param {import('react').ReactNode} props.name
 * @param {import('react').ReactNode} props.type
 */
export function OptionHeader({ styles, name, type }) {
  return (
    <div className={styles.optionHeader}>
      <span className={styles.optionName}>{name}</span>
      <span className={styles.optionType}>{type}</span>
    </div>
  );
}

/**
 * One labelled consequence of an option.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - Needs `outcome`, `outcomeLabel` and `outcomeText`
 * @param {string | undefined} props.kind - The panel's class for this outcome,
 *   such as `styles.success`; a CSS Module types every class as possibly missing
 * @param {import('react').ReactNode} props.label
 * @param {import('react').ReactNode} props.children - The consequence
 */
export function OutcomeLine({ styles, kind, label, children }) {
  return (
    <div className={`${styles.outcome} ${kind}`}>
      <span className={styles.outcomeLabel}>{label}</span>
      <span className={styles.outcomeText}>{children}</span>
    </div>
  );
}

/**
 * A labelled chance of success.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - Needs `probabilityDisplay`, `probLabel` and `probValue`
 * @param {import('react').ReactNode} props.label
 * @param {import('react').ReactNode} props.children - The chance, as displayed
 */
export function ProbabilityRow({ styles, label, children }) {
  return (
    <div className={styles.probabilityDisplay}>
      <span className={styles.probLabel}>{label}</span>
      <span className={styles.probValue}>{children}</span>
    </div>
  );
}
