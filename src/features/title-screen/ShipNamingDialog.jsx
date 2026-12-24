/**
 * @fileoverview The dialog where a new game's ship gets its name. It suggests
 * names, and sanitizes what the player types.
 *
 * React Migration Spec: Requirements 48.1, 48.2, 48.3, 48.4, 48.5, 48.6, 48.7
 */

import { useEffect, useRef, useState } from 'react';

import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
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
  const contentRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(dialogRef);
  // On a small screen, focusing the name field scrolled past the story.
  // After the trap, which focuses it again.
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, []);

  const handleSubmit = () => {
    const sanitized = sanitizeShipName(shipName);
    onSubmit(sanitized);
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
    // Still held from the button that led here, it would skip the story
    if (e.key === 'Enter' && !e.repeat) handleSubmit();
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
        aria-describedby="ship-naming-story"
      >
        <div
          ref={contentRef}
          className={`${modalStyles.modalContent} ${styles.shipNamingContent}`}
        >
          <h2 id="ship-naming-title" className={modalStyles.modalTitle}>
            {t('title.shipNaming.title')}
          </h2>
          <p id="ship-naming-story" className={styles.story}>
            {t('title.shipNaming.story', {
              debt: t('common.credits', {
                amount: NEW_GAME_DEFAULTS.STARTING_DEBT,
              }),
            })}
          </p>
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

          <div
            className={`${modalStyles.modalActions} ${styles.shipNamingActions}`}
          >
            <button className={modalStyles.modalConfirm} onClick={handleSubmit}>
              {t('title.shipNaming.confirm')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
