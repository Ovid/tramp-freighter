/**
 * @fileoverview Asks how the active language should address the player. It is
 * about wording, never about who the player is.
 */

import { useId } from 'react';

import { useLocale, useT } from '@hooks/useLocale.js';
import { CAPTAIN_FORMS, getCaptainForm, setCaptainForm } from '@i18n/index.js';

import styles from './CaptainFormSelect.module.css';

const LABELS = /** @type {const} */ ({
  neutral: 'components.captainForm.neutral',
  masculine: 'components.captainForm.masculine',
  feminine: 'components.captainForm.feminine',
});

export function CaptainFormSelect() {
  const t = useT();
  const locale = useLocale();
  const id = useId();
  const chosen = getCaptainForm(locale);

  return (
    <div
      role="radiogroup"
      className={styles.captainForm}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
    >
      <p id={`${id}-label`}>{t('components.captainForm.label')}</p>
      {CAPTAIN_FORMS.map((form) => (
        <label key={form}>
          <input
            type="radio"
            name={id}
            checked={form === chosen}
            onChange={() => setCaptainForm(form)}
          />
          {t(LABELS[form])}
        </label>
      ))}
      <p id={`${id}-hint`} className={styles.hint}>
        {t('components.captainForm.hint')}
      </p>
    </div>
  );
}
