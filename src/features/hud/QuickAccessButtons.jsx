import { useEffect, useState } from 'react';

import { EVENT_NAMES } from '@game/event-names.js';
import { useAnimationLock } from '@hooks/useAnimationLock';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useStarData } from '@hooks/useStarData';

import { ANIMATION_POLL_INTERVAL } from '@components/ui-config.js';

import styles from './QuickAccessButtons.module.css';

/**
 * QuickAccessButtons component displays quick access buttons for common actions.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - locationChanged: Updates button state when player location changes
 *
 * Uses useAnimationLock to disable buttons during animations.
 * Polls animation state after location changes to re-enable buttons when animation completes.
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
  const animationLock = useAnimationLock();
  const [isAnimationRunning, setIsAnimationRunning] = useState(false);

  // Get current system data
  const currentSystem = starData.find((s) => s.id === currentSystemId);

  if (!currentSystem) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Determine if docking is available (system has a station)
  const canDock = currentSystem.st > 0 && !encounterOpen;

  // Poll animation lock state after location changes
  // Location changes before animation completes, so we need to poll until animation finishes
  useEffect(() => {
    const checkAnimationState = () => {
      const locked = animationLock.isLocked();
      setIsAnimationRunning(locked);
      return locked;
    };

    // Check immediately
    const isLocked = checkAnimationState();

    // If animation is running, poll until it completes
    if (isLocked) {
      const pollInterval = setInterval(() => {
        const stillLocked = checkAnimationState();
        if (!stillLocked) {
          clearInterval(pollInterval);
        }
      }, ANIMATION_POLL_INTERVAL); // Poll every 100ms

      return () => clearInterval(pollInterval);
    }
    return undefined;
  }, [currentSystemId, animationLock]);

  const handleSystemInfo = () => {
    // Accessible even during animations, but not over an encounter
    if (encounterOpen) return;
    if (onSystemInfo) {
      onSystemInfo();
    }
  };

  const handleDock = () => {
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
