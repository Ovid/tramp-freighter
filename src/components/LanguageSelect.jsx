import { useLocale } from '@hooks/useLocale.js';
import { LOCALES, PICKER_LABEL, setLocale } from '@i18n/index.js';

import { CustomSelect } from '@components/CustomSelect.jsx';

import styles from './LanguageSelect.module.css';

// Each name carries its own lang so a screen reader says it in that language
const OPTIONS = Object.entries(LOCALES).map(([value, label]) => ({
  value,
  label,
  lang: value,
}));

/** Picks the game's language */
export function LanguageSelect() {
  const locale = useLocale();
  return (
    <div className={styles.languageSelect}>
      <span className={styles.label}>{PICKER_LABEL}</span>
      <CustomSelect
        options={OPTIONS}
        value={locale}
        onChange={setLocale}
        aria-label={PICKER_LABEL}
      />
    </div>
  );
}
