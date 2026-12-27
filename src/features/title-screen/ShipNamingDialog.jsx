/**
 * @fileoverview The dialog where a new game's ship gets its name, and its
 * captain may get one. It suggests ship names, and sanitizes the one the player
 * types.
 */

import { useEffect, useRef, useState } from 'react';

import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { readCaptainName } from '@game/utils/captain-name.js';
import { sanitizeShipName } from '@game/utils/ship-name.js';
import { useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';
import { keyOf } from '@i18n/index.js';

import { CaptainNameField } from '@components/CaptainNameField.jsx';
import { firstClickOnly } from '@components/first-click.js';
import { isComposing } from '@components/ime.js';
import modalStyles from '@components/styles/modal.module.css';

import styles from './ShipNamingDialog.module.css';

/**
 * @param {Object} props
 * @param {(shipName: string, captainName: string) => void} props.onSubmit -
 *   Given SHIP_CONFIG.DEFAULT_NAME when the player names no ship, and '' when
 *   they name no captain
 * @returns {JSX.Element}
 */
export function ShipNamingDialog({ onSubmit }) {
  const t = useT();
  const [shipName, setShipName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [captainProblem, setCaptainProblem] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  const dialogRef = useRef(null);
  const contentRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(dialogRef);
  // The trap focuses the first field, which scrolls a small screen past the
  // story, so this must run after it
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, []);

  const handleSubmit = () => {
    const captain = readCaptainName(captainName);
    if (!captain.success) {
      setCaptainProblem(captain);
      return;
    }
    onSubmit(sanitizeShipName(shipName), captain.name);
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !isComposing(e)) handleSubmit();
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
          <CaptainNameField
            value={captainName}
            onChange={(typed) => {
              setCaptainName(typed);
              setCaptainProblem(null);
            }}
            onEnter={handleSubmit}
            problem={captainProblem}
          />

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
            <button
              className={modalStyles.modalConfirm}
              onClick={firstClickOnly(handleSubmit)}
            >
              {t('title.shipNaming.confirm')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
