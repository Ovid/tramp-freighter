/** @fileoverview The HUD's credits and debt. */

import { EVENT_NAMES } from '@game/event-names.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';

import hudStyles from '@components/styles/hud-section.module.css';

/**
 * ResourceBar component displays player credits and debt.
 *
 * Uses the Bridge Pattern to subscribe to GameCoordinator events:
 * - creditsChanged: Updates when player credits change
 * - debtChanged: Updates when player debt changes
 *
 * React Migration Spec: Requirements 7.1, 7.2, 24.4
 */
export function ResourceBar() {
  const t = useT();
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const debt = useInGameEvent(EVENT_NAMES.DEBT_CHANGED);

  return (
    <div className={hudStyles.hudSection}>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.resources.credits')}</span>
        <span className={hudStyles.hudValue}>{formatCredits(credits)}</span>
      </div>
      <div className={hudStyles.hudRow}>
        <span className={hudStyles.hudLabel}>{t('hud.resources.debt')}</span>
        <span className={hudStyles.hudValue}>{formatCredits(debt)}</span>
      </div>
    </div>
  );
}
