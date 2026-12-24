/**
 * @fileoverview The button on the Pavonis run and epilogue screens. Other
 * screens style a plain <button>, often with styles/button.module.css.
 */

import React from 'react';

import styles from './Button.module.css';

/**
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {React.MouseEventHandler<HTMLButtonElement>} [props.onClick]
 * @param {boolean} [props.disabled]
 * @param {'button' | 'submit' | 'reset'} [props.type]
 * @param {boolean} [props.compact] - Size to the label instead of filling the row
 * @returns {JSX.Element}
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
