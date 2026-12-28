/**
 * @fileoverview A field for a name the player gives: its label, what it takes,
 * and what is wrong with what was typed. Whoever draws it keeps the text and
 * decides when to use it.
 */

import { useEffect, useRef } from 'react';

import { useT } from '@hooks/useLocale.js';

import { isComposing } from './ime.js';
import { messageText } from './message-text.js';

import styles from './NameField.module.css';
import validationStyles from './styles/validation.module.css';

/**
 * @param {Object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {string} props.placeholder
 * @param {string} props.hint
 * @param {string} props.value
 * @param {(typed: string) => void} props.onChange
 * @param {() => void} props.onEnter
 * @param {import('./message-text.js').StoredMessage} props.problem - Why the
 *   name was refused, or null
 */
export function NameField({
  id,
  label,
  placeholder,
  hint,
  value,
  onChange,
  onEnter,
  problem,
}) {
  const t = useT();
  const hintId = `${id}-hint`;
  const problemId = `${id}-problem`;
  const inputRef = useRef(/** @type {HTMLInputElement|null} */ (null));
  const problemRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  // The button that refused the name can be out of sight of it. Focus scrolls
  // to the input only, which can leave the message under it out of sight.
  useEffect(() => {
    if (!problem) return;
    inputRef.current?.focus();
    problemRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [problem]);

  return (
    <div className={styles.nameField}>
      <label htmlFor={id}>{label}</label>
      {/* No maxLength: it cuts a pasted name without a word, and can cut a
          character in two */}
      <input
        id={id}
        ref={inputRef}
        type="text"
        dir="auto"
        autoComplete="off"
        spellCheck={false}
        value={value}
        placeholder={placeholder}
        aria-invalid={Boolean(problem)}
        aria-describedby={problem ? `${problemId} ${hintId}` : hintId}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (isComposing(e)) {
            // A menu around the field would close on the word's Escape
            e.stopPropagation();
            return;
          }
          if (e.key === 'Enter') onEnter();
        }}
      />
      {problem && (
        <div
          id={problemId}
          ref={problemRef}
          role="alert"
          className={`${validationStyles.validationMessage} ${validationStyles.error}`}
        >
          {messageText(t, problem)}
        </div>
      )}
      <p id={hintId} className={styles.hint}>
        {hint}
      </p>
    </div>
  );
}
