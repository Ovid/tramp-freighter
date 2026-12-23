/**
 * @fileoverview The epilogue screen: how the player's story ended, their
 * statistics, and then the credits.
 */

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useGame } from '@context/GameContext.jsx';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { useT } from '@hooks/useLocale.js';

import { Button } from '@components/Button.jsx';
import { Portrait } from '@components/portraits/Portrait.jsx';
import { getArtUrl } from '@components/portraits/portrait-url.js';
import { CREDITS_CONFIG } from '@components/ui-config.js';

import { EndCredits } from './EndCredits.jsx';

import endgameStyles from './endgame.module.css';
import styles from './Epilogue.module.css';

// Key art is the whole ending's picture, so it leads the panel rather than
// sitting beside the section that chose it
/**
 * @template {{art: string|undefined}} T
 * @param {T} section
 * @returns {section is T & {art: string}}
 */
const isHero = (section) => section.art?.startsWith('keyart/') === true;

/**
 * @param {Object} props
 * @param {() => void} props.onCreditsComplete
 */
export function Epilogue({ onCreditsComplete }) {
  const t = useT();
  const game = useGame();
  const [phase, setPhase] = useState('epilogue');

  // Built each render, not memoized: the text is translated when generated,
  // so a language switch needs a fresh call
  const sections = game.getEpilogueData();
  const stats = useMemo(() => game.getEpilogueStats(), [game]);
  const hero = sections.find(isHero);

  const fadeTimerRef = useRef(
    /** @type {ReturnType<typeof setTimeout>|undefined} */ (undefined)
  );
  const revealTimerRef = useRef(
    /** @type {ReturnType<typeof setTimeout>|undefined} */ (undefined)
  );

  useEffect(() => {
    return () => {
      clearTimeout(fadeTimerRef.current);
      clearTimeout(revealTimerRef.current);
    };
  }, []);

  const handleCreditsClick = useCallback(() => {
    setPhase('fading');
    fadeTimerRef.current = setTimeout(() => {
      setPhase('credits');
      revealTimerRef.current = setTimeout(() => {
        setPhase('credits-revealed');
      }, CREDITS_CONFIG.FADE_IN_MS);
    }, CREDITS_CONFIG.FADE_OUT_MS + CREDITS_CONFIG.FADE_HOLD_MS);
  }, []);

  if (phase === 'credits' || phase === 'credits-revealed') {
    return (
      <>
        <EndCredits onCreditsComplete={onCreditsComplete} />
        {phase === 'credits' && <div className={styles.creditsBlackoutOut} />}
      </>
    );
  }

  if (phase === 'stats' || phase === 'fading') {
    const isFading = phase === 'fading';
    return (
      <>
        {isFading && <div className={styles.creditsBlackout} />}
        <div id="epilogue" className={styles.epilogue}>
          <div className={styles.epiloguePanel}>
            <h2>{t('endgame.epilogue.statsTitle')}</h2>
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
                <span>
                  {t('endgame.epilogue.units', { count: stats.cargoHauled })}
                </span>
              </div>
              <div className={styles.statRow}>
                <span>{t('endgame.epilogue.jumpsMade')}</span>
                <span>{stats.jumpsCompleted}</span>
              </div>
            </div>
            <Button onClick={handleCreditsClick} disabled={isFading}>
              {t('endgame.epilogue.credits')}
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div id="epilogue" className={styles.epilogue}>
      <div className={styles.epiloguePanel}>
        {hero && (
          <Portrait
            src={getArtUrl(hero.art)}
            className={endgameStyles.endgameHero}
          />
        )}
        <h2>{t('endgame.epilogue.title')}</h2>
        {sections.map((section) => (
          <Fragment key={section.id}>
            {section.art && !isHero(section) && (
              <Portrait
                src={getArtUrl(section.art)}
                className={endgameStyles.endgamePortrait}
              />
            )}
            <p className={styles.epilogueText}>{section.text}</p>
          </Fragment>
        ))}
        <Button onClick={() => setPhase('stats')}>
          {t('endgame.epilogue.continue')}
        </Button>
      </div>
    </div>
  );
}
