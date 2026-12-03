import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES } from '@game/constants.js';
import { ACHIEVEMENT_CATEGORIES } from '@game/data/achievements-data.js';
import { toPercent } from '@game/utils/string-utils.js';
import { useGameEvent } from '@hooks/useGameEvent.js';

import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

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
    <div className="achievements-list">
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
          <div className="achievement-category" key={category}>
            <h3 className="achievement-category-title">
              <Portrait
                src={getPortraitUrl('badge', category)}
                className={`portrait-thumb badge badge-tier-${topTier}`}
              />
              {CATEGORY_DISPLAY_NAMES[category]}
            </h3>
            {categoryAchievements.map((achievement) => {
              const percent = Math.min(
                100,
                toPercent(achievement.current / achievement.target)
              );
              return (
                <div className="achievement-item" key={achievement.id}>
                  <div className="achievement-header">
                    <span
                      className={`achievement-name ${achievement.unlocked ? 'unlocked' : ''}`}
                    >
                      {achievement.unlocked ? '\u2713 ' : ''}
                      {achievement.name}
                    </span>
                    <span className="achievement-progress-text">
                      {achievement.current.toLocaleString()}/
                      {achievement.target.toLocaleString()}
                    </span>
                  </div>
                  <div className="achievement-description">
                    {achievement.description}
                  </div>
                  <div
                    className="achievement-progress-bar"
                    role="progressbar"
                    aria-label={achievement.name}
                    aria-valuenow={achievement.current}
                    aria-valuemin={0}
                    aria-valuemax={achievement.target}
                  >
                    <div
                      className={`achievement-progress-fill ${achievement.unlocked ? 'complete' : ''}`}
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
