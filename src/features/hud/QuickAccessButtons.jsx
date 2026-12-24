/**
 * @fileoverview The HUD's buttons for docking and for reading about the
 * current system.
 */

import { useGame } from '@context/GameContext';
import { EVENT_NAMES } from '@game/event-names.js';
import { JUMPING_EVENTS } from '@game/state/managers/navigation.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import styles from './QuickAccessButtons.module.css';

/**
 * QuickAccessButtons component displays quick access buttons for common actions.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - locationChanged: Updates button state when player location changes
 *
 * Dock is disabled while the game reports a jump in progress.
 *
 * React Migration Spec: Requirements 46.1, 46.2, 46.3, 46.4, 46.5
 *
 * @param {Object} props
 * @param {() => void} props.onDock - Callback to trigger docking at a station
 * @param {() => void} props.onSystemInfo - Callback to open system info panel
 */
export function QuickAccessButtons({ onDock, onSystemInfo }) {
  const t = useT();
  const starData = useStarData();
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  // The game refuses to dock or jump mid-encounter; say so instead of a dead
  // click or a map panel open beside the encounter
  const encounterOpen = useInGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED) !== null;
  const game = useGame();
  useGameEvents(JUMPING_EVENTS);
  const isAnimationRunning = game.isJumping();

  // Get current system data
  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Determine if docking is available (system has a station)
  const canDock = currentSystem.st > 0 && !encounterOpen;

  /** @param {import('react').MouseEvent} event */
  const handleSystemInfo = (event) => {
    // A double-click's second click would close the panel the first one opened
    if (event.detail > 1) return;
    // Accessible even during animations, but not over an encounter
    if (encounterOpen) return;
    if (onSystemInfo) {
      onSystemInfo();
    }
  };

  /** @param {import('react').MouseEvent} event */
  const handleDock = (event) => {
    // A double-click's second click would land on what the first one opened,
    // and undock
    if (event.detail > 1) return;
    // Don't execute if animation is running
    if (isAnimationRunning) return;

    if (canDock && onDock) {
      onDock();
    }
  };

  return (
    <div className={styles.hudQuickAccess}>
      <div className={styles.hudQuickAccessLabel}>
        {t('hud.quickAccess.label')}
      </div>
      <div className={styles.hudQuickAccessButtons}>
        <button
          className={styles.quickAccessBtn}
          onClick={handleDock}
          disabled={!canDock || isAnimationRunning}
        >
          {t('hud.quickAccess.dock')}
        </button>
        <button
          className={styles.quickAccessBtn}
          onClick={handleSystemInfo}
          disabled={encounterOpen}
        >
          {t('hud.quickAccess.systemInfo')}
        </button>
      </div>
    </div>
  );
}
