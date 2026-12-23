/**
 * @fileoverview Lists every achievement by category, with the player's
 * progress toward it.
 */

import { useGame } from '@context/GameContext.jsx';
import { ACHIEVEMENT_CATEGORIES } from '@game/data/achievements-data.js';
import { ACHIEVEMENT_PROGRESS_EVENTS } from '@game/state/managers/achievements.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useGameEvents } from '@hooks/useGameEvent.js';
import { useT } from '@hooks/useLocale.js';
import { keyOf } from '@i18n/index.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';

import styles from './AchievementsList.module.css';

/** @type {Record<string, import('@i18n/index.js').MessageKey>} */
const CATEGORY_KEYS = {
  exploration: 'achievements.category.exploration',
  trading: 'achievements.category.trading',
  social: 'achievements.category.social',
  survival: 'achievements.category.survival',
  danger: 'achievements.category.danger',
  moral: 'achievements.category.moral',
};

export function AchievementsList() {
  const t = useT();
  const game = useGame();
  useGameEvents(ACHIEVEMENT_PROGRESS_EVENTS);

  const progress = game.getAchievementProgress();

  return (
    <div>
      {ACHIEVEMENT_CATEGORIES.map((category) => {
        const categoryAchievements = progress
          .filter((a) => a.category === category)
          .sort((a, b) => a.tier - b.tier);
        // Tier 0 means nothing unlocked yet; the CSS greys the badge out
        const categoryKey = CATEGORY_KEYS[category];
        const topTier = Math.max(
          0,
          ...categoryAchievements.filter((a) => a.unlocked).map((a) => a.tier)
        );

        return (
          <div className={styles.achievementCategory} key={category}>
            <h3 className={styles.achievementCategoryTitle}>
              <Portrait
                src={getPortraitUrl('badge', category)}
                className={`${styles.badge} ${styles[`badge-tier-${topTier}`]}`}
              />
              {categoryKey && t(categoryKey)}
            </h3>
            {categoryAchievements.map((achievement) => {
              const name = t(keyOf('achievement', `${achievement.id}.name`));
              const percent = Math.min(
                100,
                toPercent(achievement.current / achievement.target)
              );
              return (
                <div className={styles.achievementItem} key={achievement.id}>
                  <div className={styles.achievementHeader}>
                    <span
                      className={`${styles.achievementName}${achievement.unlocked ? ` ${styles.unlocked}` : ''}`}
                    >
                      {achievement.unlocked ? '\u2713 ' : ''}
                      {name}
                    </span>
                    <span className={styles.achievementProgressText}>
                      {t('achievements.list.progress', {
                        current: achievement.current,
                        target: achievement.target,
                      })}
                    </span>
                  </div>
                  <div className={styles.achievementDescription}>
                    {t(keyOf('achievement', `${achievement.id}.description`), {
                      target: achievement.target,
                    })}
                  </div>
                  <div
                    className={styles.achievementProgressBar}
                    role="progressbar"
                    aria-label={name}
                    aria-valuenow={achievement.current}
                    aria-valuemin={0}
                    aria-valuemax={achievement.target}
                  >
                    <div
                      className={`${styles.achievementProgressFill}${achievement.unlocked ? ` ${styles.complete}` : ''}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
