import { useId } from 'react';

import { useLocale } from '@hooks/useLocale.js';
import { LOCALES, PICKER_LABEL, setLocale } from '@i18n/index.js';

import styles from './LanguageSelect.module.css';

/** @typedef {keyof typeof LOCALES} Locale */

const LISTED = /** @type {Locale[]} */ (Object.keys(LOCALES));

/** Picks the game's language */
export function LanguageSelect() {
  const locale = useLocale();
  const id = useId();
  return (
    <div className={styles.languageSelect}>
      <label htmlFor={id} className={styles.label}>
        {PICKER_LABEL}
      </label>
      <select
        id={id}
        className={styles.select}
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
      >
        {LISTED.map((code) => (
          <option key={code} value={code} lang={code}>
            {LOCALES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
