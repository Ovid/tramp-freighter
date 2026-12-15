import { useLocale, useT } from '@hooks/useLocale.js';
import { LOCALES, setLocale } from '@i18n/index.js';

import { CustomSelect } from '@components/CustomSelect.jsx';

import styles from './LanguageSelect.module.css';

// Each name carries its own lang so a screen reader says it in that language
const OPTIONS = Object.entries(LOCALES).map(([value, label]) => ({
  value,
  label,
  lang: value,
}));

/**
 * Picks the game's language. A globe marks it rather than a word: a player
 * who can't read the current language still recognizes it, and flags would
 * name countries, not languages.
 */
export function LanguageSelect() {
  const locale = useLocale();
  const t = useT();
  return (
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
        onChange={setLocale}
        aria-label={t('components.languageSelect.label')}
      />
    </div>
  );
}
