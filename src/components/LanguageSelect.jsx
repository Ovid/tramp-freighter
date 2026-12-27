/**
 * @fileoverview The language picker, and under it how that language addresses
 * the player.
 */

import { useNotificationContext } from '@context/NotificationContext.jsx';
import { useLocale, useT } from '@hooks/useLocale.js';
import { LOCALES, setLocale } from '@i18n/index.js';

import { CaptainFormSelect } from '@components/CaptainFormSelect.jsx';
import { CustomSelect } from '@components/CustomSelect.jsx';
import { NOTIFICATION_CONFIG } from '@components/ui-config.js';

import styles from './LanguageSelect.module.css';

// Each name carries its own lang so a screen reader says it in that language
const OPTIONS = Object.entries(LOCALES).map(([value, label]) => ({
  value,
  label,
  lang: value,
}));

/**
 * A globe marks it rather than a word, so a player who can't read the current
 * language still recognizes it. Flags would name countries, not languages.
 */
export function LanguageSelect() {
  const locale = useLocale();
  const t = useT();
  const notifications = useNotificationContext();

  /** @param {string} next */
  const handleChange = async (next) => {
    try {
      await setLocale(next);
    } catch {
      notifications?.showError(
        t('components.languageSelect.failed', {
          language: LOCALES[/** @type {keyof typeof LOCALES} */ (next)],
        }),
        NOTIFICATION_CONFIG.LANGUAGE_FAILED_DURATION
      );
    }
  };

  return (
    <>
      <div className={styles.languageSelect}>
        <svg
          className={styles.globe}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <ellipse cx="12" cy="12" rx="4" ry="10" />
          <path d="M2 12h20M4 7h16M4 17h16" />
        </svg>
        <CustomSelect
          options={OPTIONS}
          value={locale}
          onChange={handleChange}
          aria-label={t('components.languageSelect.label')}
        />
      </div>
      <CaptainFormSelect />
    </>
  );
}
