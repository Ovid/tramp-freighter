import { EVENT_NAMES } from '@game/event-names.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import hudStyles from '@components/styles/hud-section.module.css';

/**
 * DateDisplay component displays the current game time.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - timeChanged: Updates when game time advances
 *
 * React Migration Spec: Requirements 7.3, 24.5
 */
export function DateDisplay() {
  const daysElapsed = useGameEvent(EVENT_NAMES.TIME_CHANGED);

  return (
    <div className={hudStyles.hudSection}>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>Date:</span>
        <span className={hudStyles.hudValue}>
          {gameDayToDate(daysElapsed ?? 0)}
        </span>
      </div>
    </div>
  );
}
