/**
 * @fileoverview The scrolling credits after the epilogue, which the player can
 * pause or skip.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useGame } from '@context/GameContext';
import { MS_PER_SECOND } from '@game/constants/game.js';
import { useT } from '@hooks/useLocale.js';

import { Portrait } from '@components/portraits/Portrait.jsx';
import { getPortraitUrl } from '@components/portraits/portrait-url.js';
import portraitStyles from '@components/styles/portrait.module.css';
import { CREDITS_CONFIG } from '@components/ui-config.js';

import { buildCastList, creditsSections } from './credits-data.js';

import styles from './EndCredits.module.css';

/**
 * @param {Object} props
 * @param {() => void} props.onCreditsComplete - Runs when the scroll ends or the
 *   player skips it. Must be stable: a new function after that runs too.
 */
export function EndCredits({ onCreditsComplete }) {
  const game = useGame();
  const t = useT();
  const [scrollFinished, setScrollFinished] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const scrollRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  const animationRef = useRef(/** @type {Animation|null} */ (null));

  // Needs no subscription: the ship cannot be renamed during the credits
  const shipName = useMemo(
    () => game.getShip()?.name || t('endgame.endCredits.yourShip'),
    [game, t]
  );
  // Built during render so the names follow a language switch
  const cast = buildCastList(game.getAllNPCs());

  const handleSkip = useCallback(() => {
    if (animationRef.current) {
      animationRef.current.cancel();
    }
    setScrollFinished(true);
  }, []);

  const handleTogglePause = useCallback(() => {
    const anim = animationRef.current;
    if (!anim || anim.playState === 'finished') return;
    if (pausedRef.current) {
      anim.play();
      pausedRef.current = false;
      setPaused(false);
    } else {
      anim.pause();
      pausedRef.current = true;
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (scrollFinished) return;
    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleSkip();
      // Space must still activate a focused control
      const tag =
        e.target instanceof Element
          ? e.target.tagName.toLowerCase()
          : undefined;
      if (
        e.key === ' ' &&
        tag !== 'button' &&
        tag !== 'input' &&
        tag !== 'select' &&
        tag !== 'textarea'
      ) {
        e.preventDefault();
        handleTogglePause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSkip, handleTogglePause, scrollFinished]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || scrollFinished) return;

    const contentHeight = el.scrollHeight;
    const viewportHeight = window.innerHeight;
    const totalDistance = contentHeight + viewportHeight;
    const durationMs =
      (totalDistance / CREDITS_CONFIG.SCROLL_SPEED_PX_PER_SEC) * MS_PER_SECOND;

    const animation = el.animate(
      [
        { transform: `translateY(${viewportHeight}px)` },
        { transform: `translateY(-${contentHeight}px)` },
      ],
      {
        duration: durationMs,
        easing: 'linear',
        fill: 'forwards',
      }
    );

    animationRef.current = animation;
    animation.onfinish = () => setScrollFinished(true);

    return () => animation.cancel();
  }, [scrollFinished]);

  useEffect(() => {
    if (scrollFinished) {
      onCreditsComplete();
    }
  }, [scrollFinished, onCreditsComplete]);

  /**
   * @param {import('./credits-data.js').CreditsSection} section
   * @param {number} idx
   */
  const renderSection = (section, idx) => {
    switch (section.type) {
      case 'title':
        return (
          <div key={idx} className={styles.creditsTitle}>
            {section.lines.map((line, i) => (
              <h1 key={i}>{line}</h1>
            ))}
          </div>
        );
      case 'separator':
        return <div key={idx} className={styles.creditsSeparator} />;
      case 'cast':
        return (
          <div key={idx} className={styles.creditsCast}>
            {cast.map((npc) => (
              <div key={npc.id} className={styles.creditsCastRow}>
                <Portrait
                  src={getPortraitUrl('npc', npc.id)}
                  className={portraitStyles.portraitThumb}
                />
                <span className={styles.creditsCastName}>{npc.name}</span>
                <span className={styles.creditsCastDots} />
                <span className={styles.creditsCastRole}>{npc.role}</span>
              </div>
            ))}
            <div className={styles.creditsCastShip}>
              <Portrait
                src={getPortraitUrl('ship', 'tanaka_mk3')}
                className={styles.shipPortrait}
              />
              <div>{t('endgame.endCredits.andIntroducing')}</div>
              <div className={styles.creditsShipName}>{shipName}</div>
              <div>{t('endgame.endCredits.asItself')}</div>
            </div>
          </div>
        );
      case 'heading':
        return (
          <div key={idx} className={styles.creditsHeading}>
            {section.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        );
      case 'role':
        return (
          <div key={idx} className={styles.creditsRole}>
            <div className={styles.creditsRoleTitle}>{section.lines[0]}</div>
            {section.lines.slice(1).map((name) => (
              <div key={name} className={styles.creditsRoleName}>
                {name}
              </div>
            ))}
          </div>
        );
      case 'credit-pair':
        return (
          <div key={idx} className={styles.creditsCast}>
            {section.pairs.map(([label, value]) => (
              <div key={label} className={styles.creditsCastRow}>
                <span className={styles.creditsCastName}>{label}</span>
                <span className={styles.creditsCastDots} />
                <span className={styles.creditsCastRole}>{value}</span>
              </div>
            ))}
          </div>
        );
      case 'thankyou':
        return (
          <div key={idx} className={styles.creditsThankyou}>
            {section.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        );
      case 'quote':
        return (
          <div key={idx} className={styles.creditsQuote}>
            {section.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        );
      default:
        return (
          <div key={idx} className={styles.creditsBody}>
            {section.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        );
    }
  };

  return (
    <div id="end-credits" className={styles.endCredits}>
      <div className={styles.creditsCenter}>
        <div className={styles.creditsScroll} ref={scrollRef}>
          {creditsSections().map(renderSection)}
        </div>
      </div>

      {!scrollFinished && (
        <div className={styles.creditsControls}>
          <button
            className={styles.creditsPauseBtn}
            onClick={handleTogglePause}
            aria-label={
              paused
                ? t('endgame.endCredits.playLabel')
                : t('endgame.endCredits.pauseLabel')
            }
          >
            {paused
              ? t('endgame.endCredits.play')
              : t('endgame.endCredits.pause')}
          </button>
          <button
            className={styles.creditsSkipBtn}
            onClick={handleSkip}
            aria-label={t('endgame.endCredits.skipLabel')}
          >
            {t('endgame.endCredits.skip')}
          </button>
        </div>
      )}
    </div>
  );
}
