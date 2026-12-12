import { useGame } from '@context/GameContext.jsx';
import { ACHIEVEMENTS_CONFIG, FACTION_CONFIG } from '@game/constants';
import { EVENT_NAMES } from '@game/event-names.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent';

import styles from './StatsSection.module.css';

/**
 * Get karma label from numeric value.
 *
 * Iterates KARMA_LABELS top-to-bottom; first entry where
 * karma >= entry.min wins. Falls back to 'Neutral'.
 *
 * @param {number} karma - Current karma value
 * @returns {string} Human-readable label
 */
export function getKarmaLabel(karma) {
  for (const entry of ACHIEVEMENTS_CONFIG.KARMA_LABELS) {
    if (karma >= entry.min) return entry.label;
  }
  return 'Neutral';
}

/**
 * Get faction standing label from numeric value.
 *
 * Iterates FACTION_LABELS top-to-bottom; first entry where
 * rep >= entry.min wins. Falls back to 'Neutral'.
 *
 * @param {number} rep - Current faction reputation value
 * @returns {string} Human-readable label
 */
export function getFactionLabel(rep) {
  for (const entry of ACHIEVEMENTS_CONFIG.FACTION_LABELS) {
    if (rep >= entry.min) return entry.label;
  }
  return 'Neutral';
}

/**
 * Capitalize the first letter of a string.
 *
 * @param {string} str - Input string
 * @returns {string} String with first character uppercased
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Human-readable labels for danger flag keys.
 */
/** @type {Array<[keyof import('@game/state/game-state').DangerFlags, string]>} */
const DANGER_FLAG_LABELS = [
  ['piratesFought', 'Pirates Fought'],
  ['piratesNegotiated', 'Pirates Negotiated'],
  ['civiliansSaved', 'Civilians Saved'],
  ['civiliansLooted', 'Civilians Looted'],
  ['inspectionsPassed', 'Inspections Passed'],
  ['inspectionsBribed', 'Inspections Bribed'],
  ['inspectionsFled', 'Inspections Fled'],
];

/**
 * StatsSection displays the player's reputation, gameplay counters,
 * and danger encounter history.
 *
 * Subscribes to karmaChanged, factionRepChanged, jumpCompleted,
 * and timeChanged events via the Bridge Pattern. Reads additional
 * stats from GameCoordinator on each render.
 */
export function StatsSection() {
  const game = useGame();
  const karma = useGameEvent(EVENT_NAMES.KARMA_CHANGED) ?? 0;
  const factions = useGameEvent(EVENT_NAMES.FACTION_REP_CHANGED) ?? {};

  // These two events cover all remaining stats: jump counters, visited
  // systems, days elapsed, and danger flags (encounters resolve pre-jump).
  // Trade stats (creditsEarned, cargoHauled) don't need subscriptions
  // because the modal must be closed to trade, and it remounts fresh.
  useGameEvent(EVENT_NAMES.JUMP_COMPLETED);
  useGameEvent(EVENT_NAMES.TIME_CHANGED);

  const snapshot = game.getStatsSnapshot();

  return (
    <div className={styles.statsSection}>
      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>Reputation &amp; Standing</h3>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Karma</span>
          <span className={styles.statValue}>
            {karma} ({getKarmaLabel(karma)})
          </span>
        </div>
        {FACTION_CONFIG.FACTIONS.map((faction) => {
          const rep = factions[faction] ?? 0;
          return (
            <div className={styles.statRow} key={faction}>
              <span className={styles.statLabel}>{capitalize(faction)}</span>
              <span className={styles.statValue}>
                {rep} ({getFactionLabel(rep)})
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>Ship's Log</h3>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Systems Visited</span>
          <span className={styles.statValue}>
            {snapshot.visitedCount} /{' '}
            {ACHIEVEMENTS_CONFIG.THRESHOLDS.EXPLORATION_TIER_4}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Jumps Completed</span>
          <span className={styles.statValue}>{snapshot.jumpsCompleted}</span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Current Date</span>
          <span className={styles.statValue}>
            {gameDayToDate(snapshot.daysElapsed ?? 0)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Credits Earned</span>
          <span className={styles.statValue}>
            {formatCredits(snapshot.creditsEarned)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Withheld by Cole</span>
          <span className={styles.statValue}>
            {formatCredits(snapshot.creditsWithheld)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Cargo Hauled</span>
          <span className={styles.statValue}>{snapshot.cargoHauled}</span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>Charitable Acts</span>
          <span className={styles.statValue}>{snapshot.charitableActs}</span>
        </div>
      </div>

      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>Danger History</h3>
        {DANGER_FLAG_LABELS.map(([key, label]) => (
          <div className={styles.statRow} key={key}>
            <span className={styles.statLabel}>{label}</span>
            <span className={styles.statValue}>
              {snapshot.dangerFlags[key] ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
