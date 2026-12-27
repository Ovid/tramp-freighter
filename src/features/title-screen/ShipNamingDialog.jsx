/**
 * @fileoverview The dialog where a new game's ship gets its name, and its
 * captain may get one. It suggests ship names, cleans the one the player types,
 * and refuses a blank one.
 */

import { useEffect, useId, useRef, useState } from 'react';

import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { readCaptainName } from '@game/utils/captain-name.js';
import { cleanShipName } from '@game/utils/ship-name.js';
import { useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';
import { keyOf } from '@i18n/index.js';

import { CaptainNameField } from '@components/CaptainNameField.jsx';
import { isLaterClick } from '@components/first-click.js';
import { isComposing } from '@components/ime.js';
import modalStyles from '@components/styles/modal.module.css';
import validationStyles from '@components/styles/validation.module.css';

import styles from './ShipNamingDialog.module.css';

/**
 * @param {Object} props
 * @param {(shipName: string, captainName: string) => void} props.onSubmit -
 *   The ship's name is never blank; the captain's is '' when they name none
 * @returns {JSX.Element}
 */
export function ShipNamingDialog({ onSubmit }) {
  const t = useT();
  const [shipName, setShipName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [captainProblem, setCaptainProblem] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  const [shipUnnamed, setShipUnnamed] = useState(false);
  const shipProblemId = useId();
  const shipInputRef = useRef(/** @type {HTMLInputElement|null} */ (null));
  const dialogRef = useRef(null);
  const contentRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(dialogRef);
  // The trap focuses the first field, which scrolls a small screen past the
  // story, so this must run after it
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, []);

  /** Returns the captain's name, or null after saying why it can't be used */
  const checkCaptain = () => {
    const captain = readCaptainName(captainName);
    if (captain.success) return captain.name;
    setCaptainProblem(captain);
    return null;
  };

  // The ship can't be renamed later, so Enter here must not start the game
  const handleCaptainEnter = () => {
    if (checkCaptain() !== null) shipInputRef.current?.focus();
  };

  const handleSubmit = () => {
    const captain = checkCaptain();
    if (captain === null) return;
    const ship = cleanShipName(shipName);
    if (!ship) {
      setShipUnnamed(true);
      shipInputRef.current?.focus();
      return;
    }
    onSubmit(ship, captain);
  };

  /** @param {import('react').KeyboardEvent} e */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !isComposing(e)) handleSubmit();
  };

  /** @param {string} name */
  const handleShipNameChange = (name) => {
    setShipName(name);
    setShipUnnamed(false);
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
            onEnter={handleCaptainEnter}
            problem={captainProblem}
          />

          <p className={styles.modalDescription}>
            {t('title.shipNaming.description')}
          </p>

          <div className={styles.shipNamingInputGroup}>
            <input
              ref={shipInputRef}
              type="text"
              className={styles.shipNameInput}
              value={shipName}
              onChange={(e) => handleShipNameChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('title.shipNaming.placeholder')}
              maxLength={SHIP_CONFIG.MAX_NAME_LENGTH}
              aria-label={t('title.shipNaming.inputLabel')}
              aria-invalid={shipUnnamed}
              aria-describedby={shipUnnamed ? shipProblemId : undefined}
            />
            {shipUnnamed && (
              <div
                id={shipProblemId}
                role="alert"
                className={`${validationStyles.validationMessage} ${validationStyles.error}`}
              >
                {t('title.shipNaming.blank')}
              </div>
            )}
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
                    onClick={() => handleShipNameChange(name)}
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
              onClick={(e) => {
                if (!isLaterClick(e)) handleSubmit();
              }}
            >
              {t('title.shipNaming.confirm')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
