import { EVENT_NAMES } from '@game/event-names.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useStarData } from '@hooks/useStarData';

import hudStyles from '@components/styles/hud-section.module.css';

/**
 * LocationDisplay component displays current system and distance from Sol.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - locationChanged: Updates when player location changes
 *
 * React Migration Spec: Requirements 7.1, 7.2, 24.4
 */
export function LocationDisplay() {
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  // Get current system data
  const system = useStarData().find((s) => s.id === currentSystemId);

  if (!system) {
    throw new Error(
      `Invalid game state: current system ID ${currentSystemId} not found in star data`
    );
  }

  // Calculate distance from Sol
  const distance = calculateDistanceFromSol(system);

  return (
    <div className={hudStyles.hudSection}>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>System:</span>
        <span id="hud-system" className={hudStyles.hudValue}>
          {system.name}
        </span>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Distance from Sol:</span>
        <span id="hud-distance" className={hudStyles.hudValue}>
          {distance.toFixed(1)} LY
        </span>
      </div>
    </div>
  );
}
