/**
 * @fileoverview Reusable Button component.
 *
 * Provides a consistent button interface across the application with
 * support for disabled state and click handlers.
 *
 * React Migration Spec: Requirements 33.1, 33.4, 33.5
 */

import React from 'react';

import styles from './Button.module.css';

/**
 * Button component with consistent styling and behavior.
 *
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Button content
 * @param {React.MouseEventHandler<HTMLButtonElement>} [props.onClick] - Click handler
 * @param {boolean} [props.disabled] - Whether button is disabled
 * @param {'button' | 'submit' | 'reset'} [props.type] - Button type
 * @param {boolean} [props.compact] - Size to the label instead of filling the row
 * @returns {JSX.Element} Button component
 */
export function Button({
  children,
  onClick,
  disabled = false,
  type = 'button',
  compact = false,
  ...rest
}) {
  return (
    <button
      type={type}
      className={compact ? `${styles.btn} ${styles.compact}` : styles.btn}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
}
