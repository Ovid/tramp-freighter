/**
 * @fileoverview The root component: decides which screen, panel, and overlay
 * is showing, and hands player actions to the GameCoordinator. Game rules
 * don't belong here.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { EVENT_NAMES } from '@game/event-names.js';
import { CURRENT_NARRATIVE_EVENTS } from '@game/state/managers/event-engine.js';

import {
  NOTIFICATION_CONFIG,
  STATION_COMPACT_BREAKPOINT_PX,
} from '@components/ui-config.js';

import { ErrorBoundary } from './components/ErrorBoundary';
import { Modal } from './components/Modal';
import { NotificationContainer } from './components/NotificationContainer';
import { useGame } from './context/GameContext';
import { MobileProvider } from './context/MobileContext';
import { useNotificationContext } from './context/NotificationContext';
import { StarmapProvider } from './context/StarmapContext';
import { AchievementToast } from './features/achievements/AchievementToast';
import { CombatPanel } from './features/danger/CombatPanel';
import { DistressCallPanel } from './features/danger/DistressCallPanel';
import { DoubleClickGuard } from './features/danger/DoubleClickGuard';
import { EncounterErrorBoundary } from './features/danger/EncounterErrorBoundary';
import { InspectionPanel } from './features/danger/InspectionPanel';
import { MechanicalFailurePanel } from './features/danger/MechanicalFailurePanel';
import { NegotiationPanel } from './features/danger/NegotiationPanel';
import { OutcomePanel } from './features/danger/OutcomePanel';
import { PirateEncounterPanel } from './features/danger/PirateEncounterPanel';
import { DevAdminPanel } from './features/dev-admin/DevAdminPanel';
import { Epilogue } from './features/endgame/Epilogue.jsx';
import { PavonisRun } from './features/endgame/PavonisRun.jsx';
import { PostCreditsStation } from './features/endgame/PostCreditsStation.jsx';
import { HUD } from './features/hud/HUD';
import { RumorAlert } from './features/hud/RumorAlert';
import { MatrixDialog } from './features/matrix/MatrixDialog.jsx';
import { MissionCompleteNotifier } from './features/missions/MissionCompleteNotifier';
import { NarrativeEventPanel } from './features/narrative/NarrativeEventPanel';
import { CameraControls } from './features/navigation/CameraControls';
import { StarMapCanvas } from './features/navigation/StarMapCanvas';
import { SystemPanel } from './features/navigation/SystemPanel';
import { describeArrival } from './features/station/arrivalUtils';
import { PanelContainer } from './features/station/PanelContainer';
import { StationMenu } from './features/station/StationMenu';
import { ShipNamingDialog } from './features/title-screen/ShipNamingDialog';
import { TitleScreen } from './features/title-screen/TitleScreen';
import { Tutorial } from './features/tutorial/Tutorial';
import { useEncounterOrchestration } from './hooks/useEncounterOrchestration';
import { useGameEvent, useGameEvents } from './hooks/useGameEvent';
import { useGameSound } from './hooks/useGameSound';
import { useLocale, useT } from './hooks/useLocale.js';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import { useMobileLayout } from './hooks/useMobileLayout';
import { playSound } from './sound/index.js';
import { getPageTitle, VIEW_MODES } from './view-modes.js';

import styles from './App.module.css';
import buttonStyles from './components/styles/button.module.css';
import modalStyles from './components/styles/modal.module.css';

// No numbers: exact values are in the Cargo Manifest and on Job Complete.
const PASSENGER_MOOD_MESSAGES = /** @type {const} */ ({
  delay: 'app.passengerMood.delay',
  combat: 'app.passengerMood.combat',
  low_life_support: 'app.passengerMood.lowLifeSupport',
  happier: 'app.passengerMood.happier',
  less_happy: 'app.passengerMood.lessHappy',
});

const STATION_COMPACT_QUERY = `(max-width: ${STATION_COMPACT_BREAKPOINT_PX}px)`;

/**
 * Root application orchestrator.
 *
 * Manages the UI state machine and coordinates between React's declarative
 * rendering and the imperative GameCoordinator. Acts as the bridge between
 * the game engine and the user interface.
 *
 * React Migration Spec: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 25.1, 25.2, 25.3, 25.4, 25.5, 47.1, 47.2, 47.3, 47.4, 47.5, 47.6, 48.1, 48.7
 *
 * @param {Object} props
 * @param {boolean} [props.devMode] - Whether dev mode is enabled (a dev build with a .dev file; see initDevMode)
 */
export default function App({ devMode = false }) {
  const game = useGame();
  const { isMobile } = useMobileLayout();
  const notificationCtx = useNotificationContext();
  const currentSystemId = useGameEvent(EVENT_NAMES.LOCATION_CHANGED);
  const savesSuspended = useGameEvent(EVENT_NAMES.SAVES_SUSPENDED);
  const docked = useGameEvent(EVENT_NAMES.DOCKED_CHANGED);
  const tutorialRunning = Boolean(
    useGameEvent(EVENT_NAMES.PREFERENCES_CHANGED)?.tutorialStep
  );
  const locale = useLocale();
  const t = useT();

  const {
    currentEncounter,
    encounterOutcome,
    encounterPhase,
    combatContext,
    escalated,
    outcomeEncounter,
    handleEncounterChoice,
    handleEncounterCrash,
    handleOutcomeContinue,
    registerSetViewMode,
  } = useEncounterOrchestration(game, notificationCtx);

  const starmapRef = useRef(
    /** @type {{selectStarById: (systemId: number) => void, deselectStar: () => void}|null} */ (
      null
    )
  );
  const mainRef = useRef(/** @type {HTMLElement|null} */ (null));

  const [baseViewMode, setViewMode] = useState(VIEW_MODES.TITLE);
  // The game owns docking, so the station is orbit with the ship docked: no
  // path can show the station to a ship the game has not docked
  const viewMode =
    baseViewMode === VIEW_MODES.ORBIT && docked
      ? VIEW_MODES.STATION
      : baseViewMode;
  useGameSound(game, viewMode);
  // Looking at the star map from the dock. Interface state: it is not
  // saved, and it ends with the dock, whichever path undocked the ship.
  const [mapOpen, setMapOpen] = useState(false);
  if (mapOpen && !docked) setMapOpen(false);
  const [activePanel, setActivePanel] = useState(
    /** @type {string|null} */ (null)
  );
  const [activePanelNpcId, setActivePanelNpcId] = useState(
    /** @type {string|null} */ (null)
  );
  const [showDevAdmin, setShowDevAdmin] = useState(false);
  const [viewingSystemId, setViewingSystemId] = useState(
    /** @type {number|null} */ (null)
  );
  const [matrixOpen, setMatrixOpen] = useState(false);
  const [narrativeCount, setNarrativeCount] = useState(0);
  const [tutorialReplays, setTutorialReplays] = useState(0);
  const [tutorialAnnouncer, setTutorialAnnouncer] = useState(
    /** @type {HTMLElement|null} */ (null)
  );

  // Starmap methods that will be provided to context.
  // Uses state (not ref) so that updating methods triggers a re-render,
  // propagating the real functions to context consumers.
  const [starmapMethods, setStarmapMethods] = useState(
    /** @type {import('@context/StarmapContext.jsx').StarmapApi} */ ({
      selectStarById: () => {},
      deselectStar: () => {},
    })
  );

  // The player closed the crashed map's message. Nothing resets this but a
  // reload: a map that failed once would likely fail again.
  const [mapClosed, setMapClosed] = useState(false);
  // From the crash on, whether or not the message is closed
  const [mapFailed, setMapFailed] = useState(false);

  // Register setViewMode with the encounter orchestration hook
  useEffect(() => {
    registerSetViewMode(setViewMode);
  }, [registerSetViewMode]);

  // The context object is rebuilt on every toast change, but its methods are
  // stable; depending on the whole object would re-show a stale event's
  // notice each time one appears or fades
  const showError = notificationCtx?.showError;
  const showInfo = notificationCtx?.showInfo;

  // Subscribed directly, like the scanner toasts: a hook would re-render all
  // of App for each one. The events carry no text; each has one notice.
  useEffect(() => {
    if (!game || !showError) return;
    const handleSaveFailed = () => showError(t('game.save.failed'));
    const handleUnexpectedError = () => showError(t('game.unexpectedError'));
    game.subscribe(EVENT_NAMES.SAVE_FAILED, handleSaveFailed);
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleUnexpectedError);
    return () => {
      game.unsubscribe(EVENT_NAMES.SAVE_FAILED, handleSaveFailed);
      game.unsubscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleUnexpectedError);
    };
  }, [game, showError, t]);

  // Move focus to the appropriate element when the view mode changes.
  // This ensures keyboard users maintain context across transitions.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      switch (viewMode) {
        case VIEW_MODES.TITLE: {
          const btn = /** @type {HTMLElement | null} */ (
            document.querySelector('[data-title-menu] button')
          );
          if (btn) btn.focus();
          break;
        }
        case VIEW_MODES.ORBIT: {
          // A dialog that opened with the view has already taken focus
          if (document.querySelector('[aria-modal="true"]')) break;
          if (mainRef.current) mainRef.current.focus();
          break;
        }
        case VIEW_MODES.STATION: {
          if (document.querySelector('[aria-modal="true"]')) break;
          const heading = /** @type {HTMLElement | null} */ (
            document.querySelector('#station-interface h2')
          );
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus();
          } else if (document.activeElement === document.body) {
            // Looking at the map from the dock. A system panel or dialog that
            // opened with it has already taken focus.
            mainRef.current?.focus();
          }
          break;
        }
        case VIEW_MODES.ENCOUNTER: {
          // Not the first button: it is a choice, and an Enter still held from
          // the jump would make it before the player has read anything
          const title = /** @type {HTMLElement | null} */ (
            document.querySelector('[aria-modal="true"] h2')
          );
          if (title) {
            title.setAttribute('tabindex', '-1');
            title.focus({ preventScroll: true });
          }
          break;
        }
        case VIEW_MODES.PAVONIS_RUN:
        case VIEW_MODES.EPILOGUE: {
          const container = /** @type {HTMLElement | null} */ (
            document.querySelector('#pavonis-run, #epilogue')
          );
          if (container) {
            container.setAttribute('tabindex', '-1');
            container.focus();
          }
          break;
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, [viewMode, mapOpen]);

  // Screen readers pick their voice from lang; RTL languages will set dir here too
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Update page title when view mode or language changes (a11y: WCAG 2.4.2)
  useEffect(() => {
    document.title = getPageTitle(viewMode, t);
  }, [viewMode, t]);

  // Exotic matter scanner feedback during docking
  useEffect(() => {
    if (!game || !showInfo) return;

    /** @param {unknown} data */
    const handleCollected = (data) => {
      // QuestManager emits {count, total}
      const { count, total } = /** @type {{count: number, total: number}} */ (
        data
      );
      showInfo(t('app.scanner.collected', { count, total }));
    };
    const handleAlreadySampled = () => {
      showInfo(t('app.scanner.alreadyScanned'));
    };
    const handleNotFound = () => {
      showInfo(t('app.scanner.notFound'));
    };

    game.subscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, handleCollected);
    game.subscribe(
      EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
      handleAlreadySampled
    );
    game.subscribe(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND, handleNotFound);
    return () => {
      game.unsubscribe(EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND, handleNotFound);
      game.unsubscribe(EVENT_NAMES.EXOTIC_MATTER_COLLECTED, handleCollected);
      game.unsubscribe(
        EVENT_NAMES.EXOTIC_MATTER_ALREADY_SAMPLED,
        handleAlreadySampled
      );
    };
  }, [game, showInfo, t]);

  useEffect(() => {
    if (!game || !showInfo) return;
    /** @param {unknown} data */
    const handleSatisfaction = (data) => {
      // MissionManager emits a reason from PASSENGER_MOOD_MESSAGES' keys
      const { reason } =
        /** @type {{reason: keyof typeof PASSENGER_MOOD_MESSAGES}} */ (data);
      showInfo(t(PASSENGER_MOOD_MESSAGES[reason]));
    };
    game.subscribe(
      EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
      handleSatisfaction
    );
    return () =>
      game.unsubscribe(
        EVENT_NAMES.PASSENGER_SATISFACTION_CHANGED,
        handleSatisfaction
      );
  }, [game, showInfo, t]);

  // The docked screen fills the window; the colony keeps the old floating
  // panel, with the map behind it
  // Asked only once docked: before a game exists there are no flags to read
  const postCredits =
    viewMode === VIEW_MODES.STATION &&
    Boolean(game.getNarrativeFlags().post_credits);
  const stationCovers =
    viewMode === VIEW_MODES.STATION && !mapOpen && !postCredits;
  // On a phone the colony fills the screen as well
  const mapCovered = stationCovers || (postCredits && isMobile);
  // With the HUD's column the station art gets too little room on a narrow
  // window, so the HUD becomes the phone's bar
  const compactHud = useMediaQuery(STATION_COMPACT_QUERY) && stationCovers;

  // Shown when a system is selected, even over other panels, but not beside
  // an encounter: a star clicked on the map would offer a jump the game refuses
  const showSystemPanel =
    viewingSystemId !== null &&
    viewMode !== VIEW_MODES.ENCOUNTER &&
    !stationCovers;

  /** @param {boolean} isNewGame */
  const handleStartGame = (isNewGame) => {
    if (isNewGame) {
      // Initialize new game
      game.initNewGame();
      // Show ship naming dialog
      setViewMode(VIEW_MODES.SHIP_NAMING);
    } else {
      // TitleScreen has already reloaded the save
      game.resumeGame();
      // A reload during an encounter returns to it (no toast: the screen says
      // it). A finished game resumes docked at the colony, as the credits
      // leave it.
      const openEncounter = game.getOpenEncounter();
      setViewMode(openEncounter ? VIEW_MODES.ENCOUNTER : VIEW_MODES.ORBIT);
      if (openEncounter) playSound('alert');
    }
  };

  /** @param {string} newName */
  const handleShipNamed = (newName) => {
    // Update ship name in game state
    game.updateShipName(newName);
    // Transition to game
    setViewMode(VIEW_MODES.ORBIT);
    game.startTutorial();
  };

  const handleDock = () => {
    if (mapOpen) {
      // The map looks like orbit, so Dock there means "back to the station"
      setMapOpen(false);
    } else if (viewMode === VIEW_MODES.STATION) {
      handleUndock();
    } else {
      // If in orbit mode, go to station
      const { success, arrival } = game.dock();
      if (!success) return;
      const notices = describeArrival(arrival);
      if (showInfo && notices.fee) showInfo(notices.fee);
      if (showInfo && notices.gift) {
        showInfo(notices.gift, NOTIFICATION_CONFIG.ARRIVAL_GIFT_DURATION);
      }
      // On mobile, drop the selected star. Desktop keeps it for the colony,
      // which still shows its panel. The docked screen hides it, and Routes
      // drops it.
      if (isMobile) handleCloseSystemPanel();
    }
  };

  const handleUndock = () => {
    game.undock();
    setActivePanel(null);
    handleCloseSystemPanel();
  };

  /**
   * @param {string} panelName
   * @param {string|null} [npcId]
   */
  const handleOpenPanel = (panelName, npcId = null) => {
    setActivePanel(panelName);
    setActivePanelNpcId(npcId);
  };

  const handleClosePanel = () => {
    setActivePanel(null);
    setActivePanelNpcId(null);
  };

  const handleOpenDevAdmin = () => {
    setShowDevAdmin(true);
  };

  const handleCloseDevAdmin = () => {
    setShowDevAdmin(false);
  };

  const handleOpenMatrix = () => {
    if (!game.isJumping()) setMatrixOpen(true);
  };

  const handleCloseMatrix = useCallback(() => setMatrixOpen(false), []);

  const handleShowMap = () => {
    handleClosePanel();
    setMapOpen(true);
  };

  const handleOpenSystemInfo = () => {
    // A second press closes the panel, unless the docked screen covers it
    const closes = !stationCovers && viewingSystemId === currentSystemId;
    if (stationCovers) handleShowMap();
    // The ring would stay on a star the panel no longer shows. During a jump
    // it marks the destination.
    handleCloseSystemPanel(game.isJumping());
    if (!closes) setViewingSystemId(currentSystemId);
  };

  /** @param {number} systemId */
  const handleSystemSelected = (systemId) => {
    // Find Star stays on screen over the docked screen, which covers the map
    if (stationCovers) handleShowMap();
    setViewingSystemId(systemId);
  };

  const handleSystemDeselected = () => {
    setViewingSystemId(null);
  };

  // With no map to select a star on, the system panel's connection list still
  // has to open the next system, or the player could never jump again
  const mapFreeMethods = {
    selectStarById: handleSystemSelected,
    deselectStar: handleSystemDeselected,
  };

  /**
   * @param {boolean} keepSelection - If true, don't deselect star (used during jump)
   */
  const handleCloseSystemPanel = (keepSelection = false) => {
    setViewingSystemId(null);
    // Deselect star in scene unless we're keeping it for jump animation
    if (!keepSelection && starmapRef.current) {
      starmapRef.current.deselectStar();
    }
  };

  // The jump undocks the ship, which closes the station menu before the
  // animation. Keep selection ring visible during animation to show destination.
  const handleJumpStart = () => {
    setActivePanel(null);
  };

  // After jump, deselect star so only current system indicator is visible.
  const handleJumpComplete = () => {
    setViewingSystemId(null);
    if (starmapRef.current) {
      starmapRef.current.deselectStar();
    }
  };

  // Narrative events are an overlay, not a view mode. The game queues them
  // and names the step on screen, so one waiting survives a reload.
  useGameEvents(CURRENT_NARRATIVE_EVENTS);
  const activeNarrativeEvent = game.getCurrentNarrative();

  const handleNarrativeClose = () => {
    setNarrativeCount((count) => count + 1);
  };

  // For leaving the game screens: App never unmounts, so a panel still open,
  // or hidden behind the docked screen, would come back on the next one
  const resetPanels = useCallback(() => {
    setActivePanel(null);
    setActivePanelNpcId(null);
    setViewingSystemId(null);
    starmapRef.current?.deselectStar();
  }, []);

  // The run is launched from Tanaka's dialogue, over the docked screen
  const handleStartPavonisRun = useCallback(() => {
    resetPanels();
    setViewMode(VIEW_MODES.PAVONIS_RUN);
  }, [resetPanels]);

  const handlePavonisComplete = () => {
    game.markVictory();
    setViewMode(VIEW_MODES.EPILOGUE);
  };

  const handleCreditsComplete = useCallback(() => {
    // Leaves the ship docked at the colony
    game.enterPostCredits();
    setViewMode(VIEW_MODES.ORBIT);
  }, [game]);

  const handleTutorialReplayed = () => {
    setTutorialReplays((count) => count + 1);
  };

  const handleReturnToTitle = () => {
    resetPanels();
    setViewMode(VIEW_MODES.TITLE);
  };

  useEffect(() => {
    game.subscribe(EVENT_NAMES.PAVONIS_RUN_TRIGGERED, handleStartPavonisRun);
    return () =>
      game.unsubscribe(
        EVENT_NAMES.PAVONIS_RUN_TRIGGERED,
        handleStartPavonisRun
      );
  }, [game, handleStartPavonisRun]);

  useEffect(() => {
    const showEpiloguePreview = () => {
      setShowDevAdmin(false);
      resetPanels();
      // The credits leave the ship docked, where an open map hides the colony
      setMapOpen(false);
      // Same path as the real ending, so the jump to Delta Pavonis can't
      // trigger a random encounter over the Epilogue
      game.markVictory();
      setViewMode(VIEW_MODES.EPILOGUE);
    };
    game.subscribe(EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED, showEpiloguePreview);
    return () =>
      game.unsubscribe(
        EVENT_NAMES.EPILOGUE_PREVIEW_TRIGGERED,
        showEpiloguePreview
      );
  }, [game, resetPanels]);

  return (
    <ErrorBoundary>
      <div>
        {viewMode !== VIEW_MODES.TITLE &&
          viewMode !== VIEW_MODES.SHIP_NAMING && (
            <a href="#main-content" className={styles.skipLink}>
              {t('app.skipToMain')}
            </a>
          )}

        {/* Outside the game-only tree so errors on the title screen are shown too */}
        <NotificationContainer />
        {/* Loading a save unlocks achievements before the game view mounts */}
        <AchievementToast />
        {/* Always on the page: a live region that arrives with its text
            already in it is not read out */}
        <div
          ref={setTutorialAnnouncer}
          className={styles.announcer}
          aria-live="polite"
          data-tutorial-announcer
        />

        {/* Title screen displayed on initial load */}
        {viewMode === VIEW_MODES.TITLE && (
          <TitleScreen onStartGame={handleStartGame} />
        )}

        {/* Ship naming dialog displayed when starting a new game */}
        {viewMode === VIEW_MODES.SHIP_NAMING && (
          <ShipNamingDialog onSubmit={handleShipNamed} />
        )}

        {/* Game components only rendered after title screen flow completes */}
        {viewMode !== VIEW_MODES.TITLE &&
          viewMode !== VIEW_MODES.SHIP_NAMING && (
            <MobileProvider isMobile={isMobile}>
              <StarmapProvider
                value={mapFailed ? mapFreeMethods : starmapMethods}
              >
                {/* Starmap is always rendered (z-index 0), unless it crashed */}
                {!mapClosed && (
                  <ErrorBoundary
                    onError={() => setMapFailed(true)}
                    onClose={() => setMapClosed(true)}
                  >
                    <StarMapCanvas
                      ref={starmapRef}
                      hidden={mapCovered}
                      paused={matrixOpen}
                      onSystemSelected={handleSystemSelected}
                      onSystemDeselected={handleSystemDeselected}
                      onTutorialReplayed={handleTutorialReplayed}
                      onOpenMatrix={handleOpenMatrix}
                      onStarmapMethodsReady={(methods) => {
                        setStarmapMethods(methods);
                      }}
                    />
                  </ErrorBoundary>
                )}

                {/* The map draws these itself, so they would go with it */}
                {mapFailed && (
                  <CameraControls
                    overStation={mapCovered}
                    onTutorialReplayed={handleTutorialReplayed}
                    onOpenMatrix={handleOpenMatrix}
                  />
                )}

                {/* HUD is always rendered */}
                <nav aria-label={t('app.hudLabel')}>
                  <HUD
                    compact={compactHud}
                    onDock={handleDock}
                    onSystemInfo={handleOpenSystemInfo}
                    panelActive={
                      activePanel !== null ||
                      viewMode === VIEW_MODES.ENCOUNTER ||
                      showSystemPanel
                    }
                  />
                </nav>
                <RumorAlert />

                <main id="main-content" ref={mainRef} tabIndex={-1}>
                  {/* Station menu displayed when docked */}
                  {viewMode === VIEW_MODES.STATION && (
                    <>
                      <MissionCompleteNotifier />
                      {mapOpen ? (
                        <button
                          className={`${buttonStyles.stationBtn} ${styles.backToStation}`}
                          onClick={() => setMapOpen(false)}
                        >
                          {t('station.menu.backToStation')}
                        </button>
                      ) : postCredits ? (
                        <PostCreditsStation
                          onOpenPanel={handleOpenPanel}
                          onReturnToTitle={handleReturnToTitle}
                        />
                      ) : (
                        <StationMenu
                          onOpenPanel={handleOpenPanel}
                          onUndock={handleUndock}
                        />
                      )}
                      {/* Panel container displayed alongside station menu */}
                      {/* Keyed so a crash doesn't follow the player to the next panel */}
                      {activePanel && (
                        <ErrorBoundary
                          key={`${activePanel}:${activePanelNpcId}`}
                          onClose={handleClosePanel}
                        >
                          <PanelContainer
                            activePanel={activePanel}
                            npcId={activePanelNpcId}
                            onClose={handleClosePanel}
                          />
                        </ErrorBoundary>
                      )}
                    </>
                  )}

                  {/* The build-flag check repeats initDevMode's so production
                      builds drop the dev admin code, not just hide it. The
                      gear would cover the credits' Skip button. */}
                  {import.meta.env.DEV &&
                    devMode &&
                    viewMode !== VIEW_MODES.EPILOGUE && (
                      <button
                        id="dev-admin-btn"
                        className={styles.devAdminBtn}
                        onClick={handleOpenDevAdmin}
                        style={{ display: 'flex' }}
                        aria-label={t('app.devAdminLabel')}
                      >
                        ⚙
                      </button>
                    )}

                  {/* Dev admin panel (only rendered in dev mode when open) */}
                  {import.meta.env.DEV && devMode && showDevAdmin && (
                    <ErrorBoundary onClose={handleCloseDevAdmin}>
                      <DevAdminPanel onClose={handleCloseDevAdmin} />
                    </ErrorBoundary>
                  )}

                  {/* System panel (rendered when viewing a system) */}
                  {showSystemPanel && (
                    <ErrorBoundary
                      key={`system:${viewingSystemId}`}
                      onClose={handleCloseSystemPanel}
                    >
                      <SystemPanel
                        viewingSystemId={viewingSystemId}
                        onClose={handleCloseSystemPanel}
                        onJumpStart={handleJumpStart}
                        onJumpComplete={handleJumpComplete}
                      />
                    </ErrorBoundary>
                  )}

                  {/* Encounter and outcome panels */}
                  {viewMode === VIEW_MODES.ENCOUNTER && (
                    <EncounterErrorBoundary onError={handleEncounterCrash}>
                      <DoubleClickGuard>
                        {currentEncounter && !encounterOutcome && (
                          <>
                            {currentEncounter.type === 'pirate' &&
                              encounterPhase === 'initial' && (
                                <PirateEncounterPanel
                                  encounter={currentEncounter.encounter}
                                  onChoice={handleEncounterChoice}
                                  escalated={escalated}
                                />
                              )}
                            {currentEncounter.type === 'pirate' &&
                              encounterPhase === 'combat' && (
                                <CombatPanel
                                  combat={currentEncounter.encounter}
                                  onChoice={handleEncounterChoice}
                                  fleeContext={combatContext}
                                />
                              )}
                            {currentEncounter.type === 'pirate' &&
                              encounterPhase === 'negotiation' && (
                                <NegotiationPanel
                                  encounter={currentEncounter.encounter}
                                  onChoice={handleEncounterChoice}
                                />
                              )}
                            {currentEncounter.type === 'inspection' && (
                              <InspectionPanel
                                inspection={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                              />
                            )}
                            {currentEncounter.type === 'mechanical_failure' && (
                              <MechanicalFailurePanel
                                failure={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                              />
                            )}
                            {currentEncounter.type === 'distress_call' && (
                              <DistressCallPanel
                                distressCall={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                              />
                            )}
                          </>
                        )}
                        {encounterOutcome && (
                          <OutcomePanel
                            outcome={encounterOutcome}
                            encounter={outcomeEncounter}
                            onContinue={handleOutcomeContinue}
                            onClose={handleOutcomeContinue}
                          />
                        )}
                      </DoubleClickGuard>
                    </EncounterErrorBoundary>
                  )}

                  {/* Narrative event overlay (renders on top of any view mode) */}
                  {/* No Close: the event stays pending in the game and in the
                      save, so closing or reloading shows it again */}
                  {activeNarrativeEvent && (
                    // Remount per event: the panel copies its event into state
                    <ErrorBoundary key={`narrative:${narrativeCount}`}>
                      <NarrativeEventPanel
                        event={activeNarrativeEvent}
                        onClose={handleNarrativeClose}
                      />
                    </ErrorBoundary>
                  )}

                  {/* Closing a crashed box ends the tutorial, which has to
                      unmount the boundary: it never clears its own error.
                      Hidden rather than unmounted during an encounter, so a
                      box the player shrank stays shrunk. */}
                  {tutorialRunning && (
                    // Remount per replay, which opens a box the player shrank
                    <ErrorBoundary
                      key={`tutorial:${tutorialReplays}`}
                      onClose={() => game.skipTutorial()}
                    >
                      <Tutorial
                        hidden={
                          viewMode !== VIEW_MODES.ORBIT &&
                          viewMode !== VIEW_MODES.STATION
                        }
                        announcer={tutorialAnnouncer}
                        atStation={stationCovers}
                        compactHud={compactHud}
                        stationPanelOpen={activePanel !== null}
                        viewingSystemId={
                          showSystemPanel ? viewingSystemId : null
                        }
                      />
                    </ErrorBoundary>
                  )}
                </main>
              </StarmapProvider>

              {matrixOpen && <MatrixDialog onClose={handleCloseMatrix} />}

              {/* Pavonis Run endgame sequence */}
              {viewMode === VIEW_MODES.PAVONIS_RUN && (
                <PavonisRun
                  onComplete={handlePavonisComplete}
                  onCancel={() => setViewMode(VIEW_MODES.ORBIT)}
                />
              )}

              {/* Epilogue after Pavonis Run */}
              {viewMode === VIEW_MODES.EPILOGUE && (
                <Epilogue onCreditsComplete={handleCreditsComplete} />
              )}
            </MobileProvider>
          )}

        {/* Another tab owns the save now; writing on would overwrite it */}
        <Modal
          isOpen={savesSuspended === true}
          onClose={() => {}}
          title={t('app.otherTab.title')}
          showCloseButton={false}
        >
          <p>{t('game.save.suspended')}</p>
          <div className={modalStyles.modalActions}>
            <button
              className={buttonStyles.menuBtn}
              onClick={() => window.location.reload()}
            >
              {t('app.otherTab.reload')}
            </button>
          </div>
        </Modal>
      </div>
    </ErrorBoundary>
  );
}
