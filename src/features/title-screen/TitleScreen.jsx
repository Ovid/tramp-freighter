/**
 * Title Screen Component
 *
 * Displays the game title screen with options to continue an existing game
 * or start a new game. Shows a confirmation modal if starting a new game
 * would overwrite an existing save.
 *
 * React Migration Spec: Requirements 47.1, 47.2, 47.3, 47.4, 47.5, 47.6, 47.7
 */
import { useEffect, useState } from 'react';

import { useGame } from '@context/GameContext';

import { ConfirmModal } from '@components/Modal';
import buttonStyles from '@components/styles/button.module.css';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import styles from './TitleScreen.module.css';

/**
 * TitleScreen component that displays the game title and menu options.
 *
 * @param {Object} props - Component props
 * @param {Callback} props.onStartGame - Callback when starting a game (isNewGame: boolean)
 * @returns {JSX.Element} Title screen component
 */
export function TitleScreen({ onStartGame }) {
  const game = useGame();
  const [hasSave, setHasSave] = useState(false);
  const [loadError, setLoadError] = useState(/** @type {string|null} */ (null));
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Check for saved game on mount
  useEffect(() => {
    setHasSave(game.hasSavedGame());
    setLoadError(game.getLoadError());
  }, [game]);

  // Reload here rather than trusting the boot-time load: the player may be
  // back from the epilogue, or the save may have changed since boot. A
  // rejected load keeps the player here, where the reason is shown.
  const handleContinue = () => {
    if (!game.loadGame()) {
      setHasSave(game.hasSavedGame());
      setLoadError(game.getLoadError());
      return;
    }
    onStartGame(false);
  };

  const handleNewGame = () => {
    if (hasSave) {
      // Show confirmation if save exists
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
        <h1 className={styles.menuTitle}>Tramp Freighter Blues</h1>
        <div className={styles.menuSubtitle}>Sol Sector Trading Simulation</div>

        {loadError && (
          <div className={styles.menuLoadError} role="alert">
            Your saved game could not be loaded: {loadError}. Starting a new
            game will replace it.
          </div>
        )}

        <div className={styles.menuButtons} data-title-menu>
          {hasSave && !loadError && (
            <button className={buttonStyles.menuBtn} onClick={handleContinue}>
              Continue Game
            </button>
          )}
          <button className={buttonStyles.menuBtn} onClick={handleNewGame}>
            New Game
          </button>
        </div>

        <div className={styles.menuFooter}>
          <div className={styles.menuVersion}>v{__APP_VERSION__}</div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirmation}
        onConfirm={handleConfirmNewGame}
        onCancel={handleCancelNewGame}
        title="Start New Game"
        message="Starting a new game will overwrite your existing save. Continue?"
        confirmText="OK"
        cancelText="Cancel"
      />
    </div>
  );
}
