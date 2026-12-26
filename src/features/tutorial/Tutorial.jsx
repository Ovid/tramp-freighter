/**
 * @fileoverview The first-run tutorial's box. TutorialManager decides the
 * step, and tutorialText.js chooses the words.
 */

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { useGame } from '@context/GameContext';
import { useMobile } from '@context/MobileContext';
import { useNotificationContext } from '@context/NotificationContext';
import {
  SOL_SYSTEM_ID,
  TUTORIAL_MEDICINE_SYSTEM_IDS,
  TUTORIAL_STEPS,
} from '@game/constants/game.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { JUMPING_EVENTS } from '@game/state/managers/navigation.js';
import { starName } from '@game/utils/display-names.js';
import { useGameEvents, useInGameEvent } from '@hooks/useGameEvent';
import { useT } from '@hooks/useLocale.js';
import { useMediaQuery } from '@hooks/useMediaQuery.js';
import { withElements } from '@i18n/with-elements.jsx';

import { firstClickOnly } from '@components/first-click.js';
import buttonStyles from '@components/styles/button.module.css';
import {
  NOTIFICATION_CONFIG,
  STATION_COMPACT_BREAKPOINT_PX,
  TUTORIAL_PANEL_ROOM_BREAKPOINT_PX,
  TUTORIAL_SHORT_WINDOW_PX,
} from '@components/ui-config.js';

import { tutorialMessages } from './tutorialText.js';

import styles from './Tutorial.module.css';

/**
 * The buttons the text names, each by the message on the button itself, so
 * the two can't drift apart.
 *
 * @type {Record<string, import('@i18n/index.js').MessageKey>}
 */
const NAMED_BUTTONS = {
  dock: 'hud.quickAccess.dock',
  systemInfo: 'hud.quickAccess.systemInfo',
  undock: 'station.menu.undock',
  finance: 'station.menu.finance',
  trade: 'station.menu.trade',
  refuel: 'station.menu.refuel',
  repairs: 'station.menu.repairs',
  restricted: 'trade.panel.restricted',
  jump: 'navigation.systemPanel.jump',
  achievements: 'navigation.cameraControls.achievements',
  settings: 'navigation.cameraControls.settings',
  instructions: 'navigation.cameraControls.instructions',
  replay: 'tutorial.replay',
};

const NO_ROOM_BY_STATION_PANEL = `(max-width: ${TUTORIAL_PANEL_ROOM_BREAKPOINT_PX - 1}px)`;
const SHORT_WINDOW = `(max-height: ${TUTORIAL_SHORT_WINDOW_PX}px)`;
const NO_ROOM_BY_SYSTEM_PANEL = `(max-width: ${STATION_COMPACT_BREAKPOINT_PX}px)`;

// The button that had focus is about to go, which would drop keyboard users
// to <body>
const focusMain = () => document.getElementById('main-content')?.focus();

/**
 * Renders nothing without a tutorial step to show, or while a jump plays. Never
 * takes focus. Shrinks when a short window or an open panel leaves it no room,
 * and expands when the room comes back, whatever the player last chose. Sets
 * `--tutorial-height` on the document root while it shows.
 *
 * @param {Object} props
 * @param {boolean} props.atStation - The docked screen is showing, not the
 *   map opened from it
 * @param {boolean} [props.compactHud] - The HUD is the phone's bar on a wider
 *   window
 * @param {number|null} props.viewingSystemId - Whose system panel is on
 *   screen
 * @param {boolean} props.stationPanelOpen
 * @param {HTMLElement|null} [props.announcer] - The live region that reads
 *   each step out
 * @param {boolean} [props.hidden] - Another screen has taken over, such as an
 *   encounter
 */
export function Tutorial({
  atStation,
  compactHud = false,
  viewingSystemId,
  stationPanelOpen,
  announcer = null,
  hidden = false,
}) {
  const game = useGame();
  const t = useT();
  const { isMobile } = useMobile();
  const notifications = useNotificationContext();
  const { tutorialStep } = useInGameEvent(EVENT_NAMES.PREFERENCES_CHANGED);
  const currentSystemId = useInGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  useGameEvents(JUMPING_EVENTS);
  const noRoomByStationPanel = useMediaQuery(NO_ROOM_BY_STATION_PANEL);
  const noRoomBySystemPanel = useMediaQuery(NO_ROOM_BY_SYSTEM_PANEL);
  const shortWindow = useMediaQuery(SHORT_WINDOW);
  // A phone is narrower than both
  const crowded =
    shortWindow ||
    (stationPanelOpen && noRoomByStationPanel) ||
    (viewingSystemId !== null && noRoomBySystemPanel);
  const [shrunk, setShrunk] = useState(crowded);
  const [prevCrowded, setPrevCrowded] = useState(crowded);
  if (crowded !== prevCrowded) {
    setPrevCrowded(crowded);
    setShrunk(crowded);
  }

  const shown = tutorialStep !== null && !hidden && !game.isJumping();
  const boxRef = useRef(/** @type {HTMLElement|null} */ (null));
  // On a phone the full-screen panels leave this much room at their foot, so
  // their last button scrolls clear of the box
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!shown || !box) return;
    const rootStyle = document.documentElement.style;
    const measure = () =>
      rootStyle.setProperty('--tutorial-height', `${box.offsetHeight}px`);
    measure();
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(measure);
    // Like offsetHeight, with the padding, which moves with the box on a phone
    observer?.observe(box, { box: 'border-box' });
    return () => {
      observer?.disconnect();
      rootStyle.removeProperty('--tutorial-height');
    };
  }, [shown]);

  if (!shown) return null;

  /** @type {'current'|'connected'|'other'|null} */
  let panel = null;
  if (viewingSystemId === currentSystemId) panel = 'current';
  else if (viewingSystemId !== null) {
    panel = game.getConnectedSystems(currentSystemId).includes(viewingSystemId)
      ? 'connected'
      : 'other';
  }

  const keys = tutorialMessages({
    step: tutorialStep,
    atStation,
    isMobile,
    compactHud,
    stationPanelOpen,
    panel,
    atSol: currentSystemId === SOL_SYSTEM_ID,
  });
  const buttonNames = Object.fromEntries(
    Object.entries(NAMED_BUTTONS).map(([name, key]) => [
      name,
      <strong key={name}>{t(key)}</strong>,
    ])
  );
  const [first, second] = TUTORIAL_MEDICINE_SYSTEM_IDS.map(starName);

  const progress = t('tutorial.progress', {
    step: TUTORIAL_STEPS.indexOf(tutorialStep) + 1,
    total: TUTORIAL_STEPS.length,
  });
  const text = keys.map((key) => (
    <p key={key}>{withElements(t, key, buttonNames, { first, second })}</p>
  ));

  // The same cases as tutorialMessages' wrap_up step
  const skippedNotice = () => {
    if (isMobile && atStation) {
      return t('tutorial.skippedAtStation', {
        undock: t('station.menu.undock'),
      });
    }
    return t(isMobile && panel ? 'tutorial.skippedOnMap' : 'tutorial.skipped');
  };

  const handleSkip = () => {
    focusMain();
    game.skipTutorial();
    notifications?.showInfo(
      skippedNotice(),
      NOTIFICATION_CONFIG.TUTORIAL_SKIPPED_DURATION
    );
  };

  const isLast = tutorialStep === TUTORIAL_STEPS.at(-1);
  const handleNext = () => {
    if (isLast) focusMain();
    game.advanceTutorial();
  };

  return (
    <section
      ref={boxRef}
      className={[
        styles.tutorial,
        atStation && styles.atStation,
        stationPanelOpen && styles.besidePanel,
        shrunk && styles.shrunk,
        // A phone's system panel fills the screen, toolbar included
        viewingSystemId === null && styles.onMap,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label={t('tutorial.title')}
      // Not data-panel, which would stop Escape from closing the other panels
      data-tutorial
    >
      <button
        className={styles.shrinkBtn}
        onClick={() => setShrunk(!shrunk)}
        aria-label={t(shrunk ? 'tutorial.expand' : 'tutorial.shrink')}
      >
        <span aria-hidden="true">{shrunk ? '+' : '–'}</span>
      </button>
      {/* The whole step, even while the box is shrunk */}
      {announcer &&
        createPortal(
          <>
            <p>
              {t('tutorial.title')} {progress}
            </p>
            {text}
          </>,
          announcer
        )}
      <h2 className={styles.title}>
        {t('tutorial.title')}{' '}
        <span className={styles.progress}>{progress}</span>
      </h2>
      {!shrunk && text}
      {!(shrunk && isLast) && (
        <div className={styles.actions}>
          {/* One element whose label changes, so it keeps focus */}
          {!shrunk && (
            <button
              className={buttonStyles.stationBtn}
              onClick={firstClickOnly(handleNext)}
            >
              {t(isLast ? 'tutorial.done' : 'tutorial.next')}
            </button>
          )}
          {!isLast && (
            <button className={buttonStyles.stationBtn} onClick={handleSkip}>
              {t('tutorial.skip')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
