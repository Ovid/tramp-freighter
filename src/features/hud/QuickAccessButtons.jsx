import { useEffect, useState } from 'react';

import { EVENT_NAMES, UI_CONFIG } from '@game/constants';
import { useAnimationLock } from '@hooks/useAnimationLock';
import { useGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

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
 * @param {Callback} props.onDock - Callback to trigger docking at a station
 * @param {Callback} props.onSystemInfo - Callback to open system info panel
 */
export function QuickAccessButtons({ onDock, onSystemInfo }) {
  const starData = useStarData();
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  // The game refuses to dock mid-encounter; say so instead of a dead click
  const encounterOpen = useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED) !== null;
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
    // Check animation state immediately
    const checkAnimationState = () => {
      try {
        const locked = animationLock.isLocked();
        setIsAnimationRunning(locked);
        return locked;
      } catch (_error) {
        // Animation system not initialized yet - treat as not locked
        setIsAnimationRunning(false);
        return false;
      }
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
      }, UI_CONFIG.ANIMATION_POLL_INTERVAL); // Poll every 100ms

      return () => clearInterval(pollInterval);
    }
    return undefined;
  }, [currentSystemId, animationLock]);

  const handleSystemInfo = () => {
    // System Info should always be accessible, even during animations
    // This allows players to view system information at any time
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
      <div className={styles.hudQuickAccessLabel}>Quick Access:</div>
      <div className={styles.hudQuickAccessButtons}>
        <button
          className={styles.quickAccessBtn}
          onClick={handleDock}
          disabled={!canDock || isAnimationRunning}
        >
          Dock
        </button>
        <button
          className={styles.quickAccessBtn}
          onClick={handleSystemInfo}
          disabled={false}
        >
          System Info
        </button>
      </div>
    </div>
  );
}
