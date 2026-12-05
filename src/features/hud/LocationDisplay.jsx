import { EVENT_NAMES } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { useGameEvent } from '@hooks/useGameEvent';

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
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);

  // Get current system data
  const system = STAR_DATA.find((s) => s.id === currentSystemId);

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
