/**
 * @fileoverview The repeated parts of an encounter option card. The card's own
 * box is its panel's, so this file has no component for it.
 */

import { useT } from '@hooks/useLocale.js';

import cardStyles from './OptionCard.module.css';

/**
 * The option's name and, beside it, what kind of option it is.
 *
 * @param {Object} props
 * @param {import('react').ReactNode} props.name
 * @param {import('react').ReactNode} props.type
 * @param {boolean} [props.conditional] - The option is offered only because of
 *   something the player has, and its type is colored to show it
 */
export function OptionHeader({ name, type, conditional = false }) {
  return (
    <div className={cardStyles.optionHeader}>
      <span className={cardStyles.optionName}>{name}</span>
      <span
        className={`${cardStyles.optionType}${conditional ? ` ${cardStyles.conditional}` : ''}`}
      >
        {type}
      </span>
    </div>
  );
}

/**
 * One labelled consequence of an option.
 *
 * @param {Object} props
 * @param {string | undefined} props.kind - A class from OptionCard.module.css,
 *   such as `cardStyles.success`; a CSS Module types every class as possibly missing
 * @param {import('react').ReactNode} props.label
 * @param {import('react').ReactNode} props.children - The consequence
 */
export function OutcomeLine({ kind, label, children }) {
  return (
    <div className={`${cardStyles.outcome} ${kind}`}>
      <span className={cardStyles.outcomeLabel}>{label}</span>
      <span className={cardStyles.outcomeText}>{children}</span>
    </div>
  );
}

/**
 * A labelled chance of success.
 *
 * @param {Object} props
 * @param {CSSModuleClasses} props.styles - The panel's own module; needs
 *   `probabilityDisplay`
 * @param {import('react').ReactNode} props.label
 * @param {import('react').ReactNode} props.children - The chance, as displayed
 */
export function ProbabilityRow({ styles, label, children }) {
  return (
    <div className={styles.probabilityDisplay}>
      <span className={cardStyles.probLabel}>{label}</span>
      <span className={cardStyles.probValue}>{children}</span>
    </div>
  );
}

/**
 * Warns that an option could lose the ship. Nothing for one that can't.
 *
 * @param {{ risk: import('@game/state/managers/danger.js').ChoiceRisk | undefined }} props
 */
export function RiskLine({ risk }) {
  const t = useT();
  if (!risk) return null;
  return (
    <div className={cardStyles.shipRisk}>
      <span aria-hidden="true">⚠ </span>
      {t(
        risk === 'destroys' ? 'danger.risk.destroys' : 'danger.risk.leadsToLoss'
      )}
    </div>
  );
}
