/**
 * @fileoverview Announces each achievement as it is unlocked, one at a time.
 */

import { useEffect, useRef, useState } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES } from '@game/event-names.js';
import { useT } from '@hooks/useLocale.js';
import { keyOf } from '@i18n/index.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import {
  ACHIEVEMENT_TOAST_DURATION,
  NOTIFICATION_CONFIG,
} from '@components/ui-config.js';

import styles from './AchievementToast.module.css';

export function AchievementToast() {
  const game = useGame();
  const t = useT();
  const [toast, setToast] = useState(
    /** @type {{id: string, category: string, tier: number}|null} */ (null)
  );
  const [fadeOut, setFadeOut] = useState(false);
  const queueRef = useRef(
    /** @type {Array<{id: string, category: string, tier: number}>} */ ([])
  );
  const showingRef = useRef(false);

  // Subscribed directly: React batches state updates, so useGameEvent would keep
  // only the last of several achievements unlocked in one pass
  useEffect(() => {
    /** @type {ReturnType<typeof setTimeout>[]} */
    let timers = [];

    function showNext() {
      const next = queueRef.current.shift();
      if (!next) {
        showingRef.current = false;
        return;
      }

      showingRef.current = true;

      setFadeOut(false);
      setToast(next);

      const fadeTimer = setTimeout(() => {
        setFadeOut(true);
      }, ACHIEVEMENT_TOAST_DURATION);

      const removeTimer = setTimeout(() => {
        setToast(null);
        setFadeOut(false);
        // In its own task, or React would batch the two setToast calls, keep
        // the element, and never replay its entrance animation
        const deferredTimer = setTimeout(showNext, 0);
        timers = [deferredTimer];
      }, ACHIEVEMENT_TOAST_DURATION + NOTIFICATION_CONFIG.FADE_DURATION);

      timers = [fadeTimer, removeTimer];
    }

    /** @param {{id: string, category: string, tier: number}} data */
    const handler = (data) => {
      queueRef.current.push(data);
      if (!showingRef.current) {
        showNext();
      }
    };

    game.subscribe(EVENT_NAMES.ACHIEVEMENT_UNLOCKED, handler);
    return () => {
      game.unsubscribe(EVENT_NAMES.ACHIEVEMENT_UNLOCKED, handler);
      timers.forEach(clearTimeout);
    };
  }, [game]);

  if (!toast) return null;

  return (
    <div
      className={`${styles.achievementToast}${fadeOut ? ` ${styles.fadeOut}` : ''}`}
      role="status"
      aria-live="polite"
    >
      <Portrait
        src={getPortraitUrl('badge', toast.category)}
        className={`${styles.badge} ${styles[`badge-tier-${toast.tier}`]}`}
      />
      <div>
        <div className={styles.achievementToastTitle}>
          {t('achievements.toast.unlocked')}
        </div>
        <div className={styles.achievementToastName}>
          {t(keyOf('achievement', `${toast.id}.name`))}
        </div>
      </div>
    </div>
  );
}
