import { useGame } from '@context/GameContext.jsx';
import { ACHIEVEMENT_CATEGORIES } from '@game/data/achievements-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';

import styles from './AchievementsList.module.css';

/** @type {Record<string, string>} */
const CATEGORY_DISPLAY_NAMES = {
  exploration: 'Exploration',
  trading: 'Trading',
  social: 'Social',
  survival: 'Survival',
  danger: 'Danger',
  moral: 'Moral',
};

export function AchievementsList() {
  const game = useGame();
  // Subscribe to trigger re-renders when achievements change.
  // The return value is not used directly because getAchievementProgress()
  // returns a computed view that cannot be reconstructed from raw event data alone.
  useGameEvent(EVENT_NAMES.ACHIEVEMENTS_CHANGED);

  const progress = game.getAchievementProgress();

  return (
    <div>
      {ACHIEVEMENT_CATEGORIES.map((category) => {
        const categoryAchievements = progress
          .filter((a) => a.category === category)
          .sort((a, b) => a.tier - b.tier);
        // Tier 0 means nothing unlocked yet; the CSS greys the badge out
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
              {CATEGORY_DISPLAY_NAMES[category]}
            </h3>
            {categoryAchievements.map((achievement) => {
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
                      {achievement.name}
                    </span>
                    <span className={styles.achievementProgressText}>
                      {achievement.current.toLocaleString()}/
                      {achievement.target.toLocaleString()}
                    </span>
                  </div>
                  <div className={styles.achievementDescription}>
                    {achievement.description}
                  </div>
                  <div
                    className={styles.achievementProgressBar}
                    role="progressbar"
                    aria-label={achievement.name}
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
