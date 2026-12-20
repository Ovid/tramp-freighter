/**
 * Title Screen Component
 *
 * Displays the game title screen with options to continue an existing game
 * or start a new game. Shows a confirmation modal if starting a new game
 * would overwrite an existing save.
 *
 * React Migration Spec: Requirements 47.1, 47.2, 47.3, 47.4, 47.5, 47.6, 47.7
 */
import { useReducer, useState } from 'react';

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/event-names.js';
import { useGameEvents } from '@hooks/useGameEvent.js';
import { useT } from '@hooks/useLocale.js';

import { LanguageSelect } from '@components/LanguageSelect.jsx';
import { ConfirmModal } from '@components/Modal';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import buttonStyles from '@components/styles/button.module.css';

import styles from './TitleScreen.module.css';

/** @type {Record<import('@game/state/game-state').LoadRepair, import('@i18n/index.js').MessageKey>} */
const LOAD_REPAIR_KEYS = {
  credits: 'title.loadRepair.credits',
  stats: 'title.loadRepair.stats',
  quirks: 'title.loadRepair.quirks',
  upgrades: 'title.loadRepair.upgrades',
};

/** @type {Record<import('@game/state/game-state').LoadErrorKind, import('@i18n/index.js').MessageKey>} */
const LOAD_ERROR_KIND_KEYS = {
  corrupted: 'title.loadError.corrupted',
  incompatible: 'title.loadError.incompatible',
  invalid: 'title.loadError.invalid',
  unreadable: 'title.loadError.unreadable',
};

const REJECTED_SAVE_FILENAME = 'tramp-freighter-save.json';

/**
 * TitleScreen component that displays the game title and menu options.
 *
 * @param {Object} props - Component props
 * @param {(isNewGame: boolean) => void} props.onStartGame - Callback when starting a game
 * @returns {JSX.Element} Title screen component
 */
export function TitleScreen({ onStartGame }) {
  const game = useGame();
  const t = useT();
  // Re-render when a Continue fails. Another tab can also write or delete
  // the save with no event here, so handlers re-read hasSavedGame
  useGameEvents([EVENT_NAMES.LOAD_FAILED]);
  const hasSave = game.hasSavedGame();
  const loadError = game.getLoadError();
  const loadErrorKind = game.getLoadErrorKind();
  const rejectedSave = loadError ? game.getRejectedSave() : null;
  const loadRepairs = game.getLoadRepairs();
  const [showConfirmation, setShowConfirmation] = useState(false);
  // The repairs live in the game, which emits nothing when a load succeeds
  const [, refresh] = useReducer((n) => n + 1, 0);

  // Reload here rather than trusting the boot-time load: the player may be
  // back from the epilogue, or the save may have changed since boot. A
  // rejected load keeps the player here, where the reason is shown. So does
  // a repair not yet on screen, which the next Continue goes past.
  const handleContinue = () => {
    if (!game.loadGame()) return;
    if (game.getLoadRepairs().some((repair) => !loadRepairs.includes(repair))) {
      refresh();
      return;
    }
    onStartGame(false);
  };

  const handleNewGame = () => {
    if (game.hasSavedGame()) {
      setShowConfirmation(true);
    } else {
      // Start new game directly if no save exists
      onStartGame(true);
    }
  };

  const handleConfirmNewGame = () => {
    setShowConfirmation(false);
    onStartGame(true); // Start new game
  };

  const handleCancelNewGame = () => {
    setShowConfirmation(false);
  };

  return (
    <div className={styles.titleScreen}>
      <Portrait
        src={getPortraitUrl('keyart', 'title')}
        className={styles.titleScreenArt}
      />
      <div className={styles.menuContent}>
        <h1 className={styles.menuTitle}>{t('title.gameName')}</h1>
        <div className={styles.menuSubtitle}>{t('title.subtitle')}</div>

        {loadError && (
          <div className={styles.menuLoadError} role="alert">
            <p>{t('title.loadError')}</p>
            {loadErrorKind && <p>{t(LOAD_ERROR_KIND_KEYS[loadErrorKind])}</p>}
            {rejectedSave !== null && (
              <p>
                {t('title.loadError.copyKept')}{' '}
                <a
                  href={`data:application/json;charset=utf-8,${encodeURIComponent(rejectedSave)}`}
                  download={REJECTED_SAVE_FILENAME}
                >
                  {t('title.loadError.download')}
                </a>
              </p>
            )}
          </div>
        )}

        {loadRepairs.length > 0 && (
          <div className={styles.menuLoadRepair} role="status">
            <p>{t('title.loadRepair.heading')}</p>
            <ul>
              {loadRepairs.map((repair) => (
                <li key={repair}>{t(LOAD_REPAIR_KEYS[repair])}</li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.menuButtons} data-title-menu>
          {hasSave && !loadError && (
            <button className={buttonStyles.menuBtn} onClick={handleContinue}>
              {t('title.continueGame')}
            </button>
          )}
          <button className={buttonStyles.menuBtn} onClick={handleNewGame}>
            {t('title.newGame')}
          </button>
        </div>

        <LanguageSelect />

        <div className={styles.menuFooter}>
          <div className={styles.menuVersion}>
            {t('title.version', { version: __APP_VERSION__ })}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirmation}
        onConfirm={handleConfirmNewGame}
        onCancel={handleCancelNewGame}
        title={t('title.confirmNewGame.title')}
        message={t('title.confirmNewGame.message')}
        confirmText={t('common.ok')}
        cancelText={t('common.cancel')}
      />
    </div>
  );
}
