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

/**
 * Toast notification that appears when an achievement is unlocked.
 *
 * Subscribes directly to the event manager (not useGameEvent) to
 * capture every ACHIEVEMENT_UNLOCKED emission in a queue. React 18
 * batches setState calls, so useGameEvent would only retain the last
 * payload when multiple achievements unlock in a single synchronous
 * pass (e.g. save migration).
 */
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

  useEffect(() => {
    // Pending timer ids, cleared on unmount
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
        // Defer showNext to a separate task so React flushes the null render
        // before mounting the next toast. Without this, React 18 batches
        // setToast(null) + setToast(next) into one render, the DOM element
        // never unmounts, and CSS entrance animations don't replay.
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
