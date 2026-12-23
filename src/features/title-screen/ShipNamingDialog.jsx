/**
 * Ship Naming Dialog Component
 *
 * Displays a dialog for the player to name their ship at the start of a new game.
 * Provides suggested names and sanitizes user input.
 *
 * React Migration Spec: Requirements 48.1, 48.2, 48.3, 48.4, 48.5, 48.6, 48.7
 */
import { useRef, useState } from 'react';

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { sanitizeShipName } from '@game/utils/string-utils';
import { useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';
import { keyOf } from '@i18n/index.js';

import modalStyles from '@components/styles/modal.module.css';

import styles from './ShipNamingDialog.module.css';

/**
 * ShipNamingDialog component that allows the player to name their ship.
 *
 * @param {Object} props - Component props
 * @param {(sanitizedName: string) => void} props.onSubmit - Callback when ship name is submitted
 * @returns {JSX.Element} Ship naming dialog component
 */
export function ShipNamingDialog({ onSubmit }) {
  const t = useT();
  const [shipName, setShipName] = useState('');
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef);

  const handleSubmit = () => {
    const sanitized = sanitizeShipName(shipName);
    onSubmit(sanitized);
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Submitting opens the briefing modal and focuses its close button
      // before this keystroke's keypress fires; left alive, it clicks Close.
      e.preventDefault();
      handleSubmit();
    }
  };

  /** @param {string} name */
  const handleSuggestionClick = (name) => {
    setShipName(name);
  };

  return (
    <div className={modalStyles.modalOverlay} data-modal-overlay>
      <div
        ref={dialogRef}
        className={modalStyles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ship-naming-title"
      >
        <div
          className={`${modalStyles.modalContent} ${styles.shipNamingContent}`}
        >
          <h2 id="ship-naming-title" className={modalStyles.modalTitle}>
            {t('title.shipNaming.title')}
          </h2>
          <p className={styles.modalDescription}>
            {t('title.shipNaming.description')}
          </p>

          <div className={styles.shipNamingInputGroup}>
            <input
              type="text"
              className={styles.shipNameInput}
              value={shipName}
              onChange={(e) => setShipName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('title.shipNaming.placeholder')}
              maxLength={SHIP_CONFIG.MAX_NAME_LENGTH}
              // A dialog moves focus to its first field (WAI-ARIA dialog pattern)
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              aria-label={t('title.shipNaming.inputLabel')}
            />
          </div>

          <div className={styles.shipNameSuggestions}>
            <p className={styles.suggestionsLabel}>
              {t('title.shipNaming.suggestions')}
            </p>
            <div className={styles.suggestionsList}>
              {SHIP_CONFIG.NAME_SUGGESTIONS.map((id) => {
                const name = t(keyOf('title.shipNaming.suggestion', id));
                return (
                  <button
                    key={id}
                    className={styles.suggestionBtn}
                    onClick={() => handleSuggestionClick(name)}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={modalStyles.modalActions}>
            <button className={modalStyles.modalConfirm} onClick={handleSubmit}>
              {t('title.shipNaming.confirm')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
