/**
 * @fileoverview The dialog where a new game gets its mode, its ship gets its
 * name, and its captain may get one. The form of address, 3D stations, and
 * sound settings are here too, to keep them off the title screen. A ship left
 * unnamed gets the default name.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { GAME_MODES, NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { readCaptainName } from '@game/utils/captain-name.js';
import { readShipName } from '@game/utils/ship-name.js';
import { useFocusTrap } from '@hooks/useFocusTrap';
import { useT } from '@hooks/useLocale.js';

import { CaptainFormSelect } from '@components/CaptainFormSelect.jsx';
import { CaptainNameField } from '@components/CaptainNameField.jsx';
import { isLaterClick } from '@components/first-click.js';
import { NameField } from '@components/NameField.jsx';
import modalStyles from '@components/styles/modal.module.css';
import { SoundModal } from '@features/sound/SoundModal.jsx';
import {
  getStations3d,
  setStations3d,
  subscribeStations3d,
} from '@features/station-3d/station-3d-setting.js';

import styles from './ShipNamingDialog.module.css';

const SHIP_FIELD_ID = 'ship-name';

/**
 * @param {Object} props
 * @param {(shipName: string, captainName: string, mode: import('@game/state/game-state').GameMode) => void} props.onSubmit -
 *   The ship's name is never blank; the captain's is '' when they name none
 * @returns {JSX.Element}
 */
export function ShipNamingDialog({ onSubmit }) {
  const t = useT();
  const [shipName, setShipName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [mode, setMode] = useState(
    /** @type {import('@game/state/game-state').GameMode} */ ('normal')
  );
  const modeId = useId();
  const stations3d = useSyncExternalStore(subscribeStations3d, getStations3d);
  const [captainProblem, setCaptainProblem] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  const [shipProblem, setShipProblem] = useState(
    /** @type {import('@components/message-text.js').StoredMessage} */ (null)
  );
  const [showSound, setShowSound] = useState(false);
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
    if (checkCaptain() !== null)
      document.getElementById(SHIP_FIELD_ID)?.focus();
  };

  const handleSubmit = () => {
    const captain = checkCaptain();
    if (captain === null) return;
    const ship = readShipName(shipName);
    if (ship.success) onSubmit(ship.name, captain, mode);
    else setShipProblem(ship);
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
            {t('title.newGame')}
          </h2>
          <p id="ship-naming-story" className={styles.story}>
            {t('title.shipNaming.story', {
              debt: t('common.credits', {
                amount: NEW_GAME_DEFAULTS.STARTING_DEBT,
              }),
            })}
          </p>
          {/* First, because Enter in the ship's name starts the game, and the
              mode can't be changed later */}
          <fieldset className={styles.modes}>
            <legend>{t('gameMode.label')}</legend>
            {GAME_MODES.map((id) => (
              <div key={id} className={styles.mode}>
                <label>
                  <input
                    type="radio"
                    name={modeId}
                    checked={id === mode}
                    aria-describedby={`${modeId}-${id}`}
                    onChange={() => setMode(id)}
                  />
                  {t(`gameMode.${id}`)}
                </label>
                <p id={`${modeId}-${id}`}>{t(`gameMode.${id}.hint`)}</p>
              </div>
            ))}
          </fieldset>

          <CaptainNameField
            value={captainName}
            onChange={(typed) => {
              setCaptainName(typed);
              setCaptainProblem(null);
            }}
            onEnter={handleCaptainEnter}
            problem={captainProblem}
          />

          <NameField
            id={SHIP_FIELD_ID}
            label={t('title.shipNaming.inputLabel')}
            placeholder={SHIP_CONFIG.DEFAULT_NAME}
            hint={t('title.shipNaming.hint', {
              max: SHIP_CONFIG.MAX_NAME_LENGTH,
              name: SHIP_CONFIG.DEFAULT_NAME,
            })}
            value={shipName}
            onChange={(typed) => {
              setShipName(typed);
              setShipProblem(null);
            }}
            onEnter={handleSubmit}
            problem={shipProblem}
          />

          <CaptainFormSelect />
          <div className={`${styles.modes} ${styles.mode}`}>
            <label>
              <input
                type="checkbox"
                checked={stations3d}
                onChange={() => setStations3d(!stations3d)}
              />
              {t('navigation.cameraControls.stations3d')}
            </label>
          </div>
          <button
            type="button"
            className={styles.soundButton}
            onClick={() => setShowSound(true)}
          >
            {t('sound.open')}
          </button>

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
      <SoundModal isOpen={showSound} onClose={() => setShowSound(false)} />
    </div>
  );
}
