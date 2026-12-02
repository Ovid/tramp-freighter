import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { CREDITS_CONFIG } from '@game/constants.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { useGameAction } from '@hooks/useGameAction.js';

import { Button } from '@components/Button.jsx';
import { Portrait } from '@features/portraits/Portrait.jsx';
import { getPortraitUrl } from '@features/portraits/portrait-url.js';

import { EndCredits } from './EndCredits.jsx';

import './endgame.css';

/** @param {string} art */
const artUrl = (art) => getPortraitUrl(...art.split('/'));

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
  const { getEpilogueData, getEpilogueStats } = useGameAction();
  const [phase, setPhase] = useState('epilogue');

  // Computed once — the game is over by the time Epilogue renders
  const sections = useMemo(() => getEpilogueData(), [getEpilogueData]);
  const stats = useMemo(() => getEpilogueStats(), [getEpilogueStats]);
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
        {phase === 'credits' && <div className="credits-blackout-out" />}
      </>
    );
  }

  if (phase === 'stats' || phase === 'fading') {
    const isFading = phase === 'fading';
    return (
      <>
        {isFading && <div className="credits-blackout" />}
        <div id="epilogue" className="visible">
          <div className="endgame-panel">
            <h2>VOYAGE STATISTICS</h2>
            <div className="stats-grid">
              <div className="stat-row">
                <span>Final date:</span>
                <span>{gameDayToDate(stats.daysElapsed ?? 0)}</span>
              </div>
              <div className="stat-row">
                <span>Systems visited:</span>
                <span>{stats.systemsVisited}</span>
              </div>
              <div className="stat-row">
                <span>Credits earned:</span>
                <span>₡{stats.creditsEarned.toLocaleString()}</span>
              </div>
              <div className="stat-row">
                <span>Jobs completed:</span>
                <span>{stats.missionsCompleted}</span>
              </div>
              <div className="stat-row">
                <span>NPCs at Trusted or higher:</span>
                <span>{stats.trustedNPCs}</span>
              </div>
              <div className="stat-row">
                <span>Cargo hauled:</span>
                <span>{stats.cargoHauled} units</span>
              </div>
              <div className="stat-row">
                <span>Jumps made:</span>
                <span>{stats.jumpsCompleted}</span>
              </div>
            </div>
            <Button onClick={handleCreditsClick} disabled={isFading}>
              Credits
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div id="epilogue" className="visible">
      <div className="endgame-panel">
        {hero && <Portrait src={artUrl(hero.art)} className="endgame-hero" />}
        <h2>EPILOGUE</h2>
        {sections.map((section) => (
          <Fragment key={section.id}>
            {section.art && !isHero(section) && (
              <Portrait src={artUrl(section.art)} />
            )}
            <p className="epilogue-text">{section.text}</p>
          </Fragment>
        ))}
        <Button onClick={() => setPhase('stats')}>Continue</Button>
      </div>
    </div>
  );
}
