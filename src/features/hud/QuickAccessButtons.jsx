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
 * @param {Object} props
 * @param {() => void} props.onDock
 * @param {() => void} props.onSystemInfo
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

  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  const canDock = currentSystem.st > 0 && !encounterOpen;

  /** @param {import('react').MouseEvent} event */
  const handleSystemInfo = (event) => {
    // A double-click's second click would close the panel the first one opened
    if (event.detail > 1) return;
    // Unlike docking, reading about the system is allowed during a jump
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
