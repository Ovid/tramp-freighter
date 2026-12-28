/**
 * @fileoverview What the player did in their career, for the epilogue and for
 * the screen that ends a hard-mode game.
 */

import { gameDayToDate } from '@game/utils/date-utils.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useT } from '@hooks/useLocale.js';

import styles from './CareerStats.module.css';

/**
 * @param {Object} props
 * @param {ReturnType<import('@game/state/game-coordinator.js').GameCoordinator['getEpilogueStats']>} props.stats
 */
export function CareerStats({ stats }) {
  const t = useT();
  return (
    <div className={styles.statsGrid}>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.finalDate')}</span>
        <span>{gameDayToDate(stats.daysElapsed ?? 0)}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.systemsVisited')}</span>
        <span>{stats.systemsVisited}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.creditsEarned')}</span>
        <span>{formatCredits(stats.creditsEarned)}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.jobsCompleted')}</span>
        <span>{stats.missionsCompleted}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.trustedNpcs')}</span>
        <span>{stats.trustedNPCs}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.cargoHauled')}</span>
        <span>{t('endgame.epilogue.units', { count: stats.cargoHauled })}</span>
      </div>
      <div className={styles.statRow}>
        <span>{t('endgame.epilogue.jumpsMade')}</span>
        <span>{stats.jumpsCompleted}</span>
      </div>
    </div>
  );
}
