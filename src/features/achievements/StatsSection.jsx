/**
 * @fileoverview The statistics half of the achievements dialog: karma, faction
 * standing, and lifetime counters.
 */

import { useGame } from '@context/GameContext.jsx';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { ACHIEVEMENTS_CONFIG } from '@game/constants/narrative.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { STATS_SNAPSHOT_EVENTS } from '@game/state/managers/state.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import { getFactionLabel, getKarmaLabel } from './standing-labels.js';

import styles from './StatsSection.module.css';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/** @type {Record<import('@game/state/game-state').Faction, MessageKey>} */
const FACTION_KEYS = {
  authorities: 'achievements.stats.authorities',
  traders: 'achievements.stats.traders',
  outlaws: 'achievements.stats.outlaws',
  civilians: 'achievements.stats.civilians',
};

/**
 * Human-readable labels for danger flag keys.
 */
/** @type {Array<[keyof import('@game/state/game-state').DangerFlags, MessageKey]>} */
const DANGER_FLAG_LABELS = [
  ['piratesFought', 'achievements.stats.piratesFought'],
  ['piratesNegotiated', 'achievements.stats.piratesNegotiated'],
  ['civiliansSaved', 'achievements.stats.civiliansSaved'],
  ['civiliansLooted', 'achievements.stats.civiliansLooted'],
  ['inspectionsPassed', 'achievements.stats.inspectionsPassed'],
  ['inspectionsBribed', 'achievements.stats.inspectionsBribed'],
  ['inspectionsFled', 'achievements.stats.inspectionsFled'],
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
  const t = useT();
  const game = useGame();
  const karma = useInGameEvent(EVENT_NAMES.KARMA_CHANGED);
  const factions = useInGameEvent(EVENT_NAMES.FACTION_REP_CHANGED);

  useGameEvents(STATS_SNAPSHOT_EVENTS);

  const snapshot = game.getStatsSnapshot();

  return (
    <div className={styles.statsSection}>
      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>
          {t('achievements.stats.reputation')}
        </h3>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.karma')}
          </span>
          <span className={styles.statValue}>
            {t('achievements.stats.standing', {
              value: karma,
              label: getKarmaLabel(karma),
            })}
          </span>
        </div>
        {FACTION_CONFIG.FACTIONS.map((faction) => {
          const rep = factions[faction] ?? 0;
          return (
            <div className={styles.statRow} key={faction}>
              <span className={styles.statLabel}>
                {t(FACTION_KEYS[faction])}
              </span>
              <span className={styles.statValue}>
                {t('achievements.stats.standing', {
                  value: rep,
                  label: getFactionLabel(rep),
                })}
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>
          {t('achievements.stats.shipsLog')}
        </h3>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.systemsVisited')}
          </span>
          <span className={styles.statValue}>
            {t('achievements.stats.systemsVisitedValue', {
              visited: snapshot.visitedCount,
              total: ACHIEVEMENTS_CONFIG.THRESHOLDS.EXPLORATION_TIER_4,
            })}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.jumpsCompleted')}
          </span>
          <span className={styles.statValue}>{snapshot.jumpsCompleted}</span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.currentDate')}
          </span>
          <span className={styles.statValue}>
            {gameDayToDate(snapshot.daysElapsed ?? 0)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.creditsEarned')}
          </span>
          <span className={styles.statValue}>
            {formatCredits(snapshot.creditsEarned)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.withheld')}
          </span>
          <span className={styles.statValue}>
            {formatCredits(snapshot.creditsWithheld)}
          </span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.cargoHauled')}
          </span>
          <span className={styles.statValue}>{snapshot.cargoHauled}</span>
        </div>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            {t('achievements.stats.charitableActs')}
          </span>
          <span className={styles.statValue}>{snapshot.charitableActs}</span>
        </div>
      </div>

      <div className={styles.statsGroup}>
        <h3 className={styles.statsGroupTitle}>
          {t('achievements.stats.dangerHistory')}
        </h3>
        {DANGER_FLAG_LABELS.map(([key, label]) => (
          <div className={styles.statRow} key={key}>
            <span className={styles.statLabel}>{t(label)}</span>
            <span className={styles.statValue}>
              {snapshot.dangerFlags[key] ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
