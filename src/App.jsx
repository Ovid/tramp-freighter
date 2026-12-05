import { useCallback, useEffect, useRef, useState } from 'react';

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
import { InstructionsModal } from './features/instructions/InstructionsModal';
import { MissionCompleteNotifier } from './features/missions/MissionCompleteNotifier';
import { NarrativeEventPanel } from './features/narrative/NarrativeEventPanel';
import { StarMapCanvas } from './features/navigation/StarMapCanvas';
import { SystemPanel } from './features/navigation/SystemPanel';
import { describeArrival } from './features/station/arrivalUtils';
import { PanelContainer } from './features/station/PanelContainer';
import { StationMenu } from './features/station/StationMenu';
import { ShipNamingDialog } from './features/title-screen/ShipNamingDialog';
import { TitleScreen } from './features/title-screen/TitleScreen';
import { EVENT_NAMES, NOTIFICATION_CONFIG } from './game/constants.js';
import { useEncounterOrchestration } from './hooks/useEncounterOrchestration';
import { useGameEvent } from './hooks/useGameEvent';
import { useMobileLayout } from './hooks/useMobileLayout';
import { getPageTitle, VIEW_MODES } from './view-modes.js';

import styles from './App.module.css';
import buttonStyles from './components/styles/button.module.css';

// No numbers: exact values are in the Cargo Manifest and on Job Complete.
const PASSENGER_MOOD_MESSAGES = {
  delay: 'Your passengers are unhappy about the delay.',
  combat: 'The fighting frightened your passengers.',
  low_life_support: 'Your passengers are uncomfortable. Life support is low.',
  happier: 'Your passengers are happier.',
  less_happy: 'Your passengers are less happy.',
};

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
  const encounterEvent = useGameEvent(EVENT_NAMES.ENCOUNTER_TRIGGERED);
  const narrativeEvent = useGameEvent(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED);
  const shipName = useGameEvent(EVENT_NAMES.SHIP_NAME_CHANGED);
  const savesSuspended = useGameEvent(EVENT_NAMES.SAVES_SUSPENDED);

  const {
    currentEncounter,
    encounterOutcome,
    encounterPhase,
    combatContext,
    handleEncounterChoice,
    handleEncounterClose,
    handleOutcomeContinue,
    handleJumpStart: encounterJumpStart,
    handleJumpComplete: encounterJumpComplete,
    registerSetViewMode,
  } = useEncounterOrchestration(game, notificationCtx, encounterEvent);

  const starmapRef = useRef(
    /** @type {{selectStarById: (systemId: number) => void, deselectStar: () => void}|null} */ (
      null
    )
  );
  const mainRef = useRef(/** @type {HTMLElement|null} */ (null));

  const [viewMode, setViewMode] = useState(VIEW_MODES.TITLE);
  const [activePanel, setActivePanel] = useState(
    /** @type {string|null} */ (null)
  );
  const [activePanelNpcId, setActivePanelNpcId] = useState(
    /** @type {string|null} */ (null)
  );
  const [showDevAdmin, setShowDevAdmin] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [viewingSystemId, setViewingSystemId] = useState(
    /** @type {number|null} */ (null)
  );
  const [activeNarrativeEvent, setActiveNarrativeEvent] = useState(
    /** @type {import('@game/state/game-state').NarrativeEventDefinition|null} */ (
      null
    )
  );
  const [lastHandledNarrative, setLastHandledNarrative] = useState(
    /** @type {import('@game/state/game-state').NarrativeEventDefinition|null} */ (
      null
    )
  );
  const [narrativeCount, setNarrativeCount] = useState(0);
  const [postCredits, setPostCredits] = useState(() => {
    try {
      return !!game.getNarrativeFlags()?.post_credits;
    } catch {
      // State not yet initialized during first render — safe to default to false
      return false;
    }
  });

  // Starmap methods that will be provided to context.
  // Uses state (not ref) so that updating methods triggers a re-render,
  // propagating the real functions to context consumers.
  const [starmapMethods, setStarmapMethods] = useState({
    selectStarById: () => {},
    deselectStar: () => {},
  });

  // Register setViewMode with the encounter orchestration hook
  useEffect(() => {
    registerSetViewMode(setViewMode);
  }, [registerSetViewMode]);

  // The context object is rebuilt on every toast change, but its methods are
  // stable; depending on the whole object would re-show a stale event's
  // notice each time one appears or fades
  const showError = notificationCtx?.showError;
  const showInfo = notificationCtx?.showInfo;

  // Subscribed directly, like the scanner toasts: these carry their data in
  // the event, and a hook would re-render all of App for each one
  useEffect(() => {
    if (!game || !showError) return;
    /** @param {unknown} data */
    const handleErrorNotice = (data) => {
      const { message } = /** @type {{message: string}} */ (data);
      if (message) showError(message);
    };
    game.subscribe(EVENT_NAMES.SAVE_FAILED, handleErrorNotice);
    game.subscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleErrorNotice);
    return () => {
      game.unsubscribe(EVENT_NAMES.SAVE_FAILED, handleErrorNotice);
      game.unsubscribe(EVENT_NAMES.UNEXPECTED_ERROR, handleErrorNotice);
    };
  }, [game, showError]);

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
          if (mainRef.current) mainRef.current.focus();
          break;
        }
        case VIEW_MODES.STATION: {
          const heading = /** @type {HTMLElement | null} */ (
            document.querySelector('#station-interface h2')
          );
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus();
          }
          break;
        }
        case VIEW_MODES.ENCOUNTER: {
          const panel = document.querySelector('[aria-modal="true"]');
          if (panel) {
            const btn = panel.querySelector('button');
            if (btn) btn.focus();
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
  }, [viewMode]);

  // Update page title when view mode changes (a11y: WCAG 2.4.2)
  useEffect(() => {
    document.title = getPageTitle(viewMode);
  }, [viewMode]);

  // Exotic matter scanner feedback during docking
  useEffect(() => {
    if (!game || !showInfo) return;

    /** @param {unknown} data */
    const handleCollected = (data) => {
      // QuestManager emits {count, total}
      const { count, total } = /** @type {{count: number, total: number}} */ (
        data
      );
      showInfo(
        `Scanner: Exotic matter detected. Sample collected. [${count}/${total}]`
      );
    };
    const handleAlreadySampled = () => {
      showInfo('Scanner: Already scanned this station.');
    };
    const handleNotFound = () => {
      showInfo('Scanner: No exotic matter here.');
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
  }, [game, showInfo]);

  useEffect(() => {
    if (!game || !showInfo) return;
    /** @param {unknown} data */
    const handleSatisfaction = (data) => {
      // MissionManager emits a reason from PASSENGER_MOOD_MESSAGES' keys
      const { reason } =
        /** @type {{reason: keyof typeof PASSENGER_MOOD_MESSAGES}} */ (data);
      showInfo(PASSENGER_MOOD_MESSAGES[reason]);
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
  }, [game, showInfo]);

  // Determine if system panel should be shown
  // Show when a system is selected (regardless of view mode)
  // System Info should always be accessible, even when panels are open
  const showSystemPanel = viewingSystemId !== null;

  /** @param {boolean} isNewGame */
  const handleStartGame = (isNewGame) => {
    if (isNewGame) {
      // Initialize new game
      game.initNewGame();
      setPostCredits(false);
      // Show ship naming dialog
      setViewMode(VIEW_MODES.SHIP_NAMING);
    } else {
      // TitleScreen has already reloaded the save
      const isPostCredits = !!game.getNarrativeFlags()?.post_credits;
      if (isPostCredits) {
        // Reset Yumi's interaction counter so the full dialogue progression
        // is available when returning from the title screen
        game.resetNPCInteractions('yumi_delta_pavonis');
      }
      setPostCredits(isPostCredits);
      // Catch up achievements a save already meets (saves from before an
      // achievement existed) here, not in loadGame: the boot-time load runs
      // before anything can show a toast, and would save the unlock unseen.
      game.checkAchievements();
      // Transition to game
      setViewMode(VIEW_MODES.ORBIT);
    }
  };

  /** @param {string} shipName */
  const handleShipNamed = (shipName) => {
    // Update ship name in game state
    game.updateShipName(shipName);
    // Transition to game
    setViewMode(VIEW_MODES.ORBIT);
    setShowInstructions(true);
  };

  const handleDock = () => {
    if (viewMode === VIEW_MODES.STATION) {
      // If currently in station mode, go back to orbit
      setViewMode(VIEW_MODES.ORBIT);
      setActivePanel(null);
    } else {
      // If in orbit mode, go to station
      const { arrival } = game.dock();
      const notices = describeArrival(arrival);
      if (showInfo && notices.fee) showInfo(notices.fee);
      if (showInfo && notices.gift) {
        showInfo(notices.gift, NOTIFICATION_CONFIG.ARRIVAL_GIFT_DURATION);
      }
      setViewMode(VIEW_MODES.STATION);
      // On mobile, dismiss the system panel since fullscreen panels can't
      // coexist. Desktop keeps it open (there's room for both).
      if (isMobile) {
        setViewingSystemId(null);
        if (starmapRef.current) {
          starmapRef.current.deselectStar();
        }
      }
    }
  };

  const handleUndock = () => {
    game.undock();
    setViewMode(VIEW_MODES.ORBIT);
    setActivePanel(null);
    setViewingSystemId(null);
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

  const handleOpenSystemInfo = () => {
    if (viewingSystemId === currentSystemId) {
      // If already viewing current system, close the panel
      setViewingSystemId(null);
    } else {
      // Open system panel for current system
      setViewingSystemId(currentSystemId);
    }
  };

  /** @param {number} systemId */
  const handleSystemSelected = (systemId) => {
    setViewingSystemId(systemId);
  };

  const handleSystemDeselected = () => {
    setViewingSystemId(null);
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

  // Close station menu immediately so user can see the animation.
  // Keep selection ring visible during animation to show destination.
  const handleJumpStart = () => {
    setViewMode(VIEW_MODES.ORBIT);
    setActivePanel(null);
    encounterJumpStart();
  };

  // After jump, deselect star so only current system indicator is visible.
  const handleJumpComplete = () => {
    setViewingSystemId(null);
    if (starmapRef.current) {
      starmapRef.current.deselectStar();
    }
    encounterJumpComplete();
  };

  // Narrative events are an overlay, not a view mode. One that arrives while
  // another is open waits until that one closes. Adjusting state during
  // render (not in an effect) avoids an extra render with the stale overlay.
  if (
    narrativeEvent &&
    !activeNarrativeEvent &&
    narrativeEvent !== lastHandledNarrative
  ) {
    setLastHandledNarrative(narrativeEvent);
    setActiveNarrativeEvent(narrativeEvent);
    setNarrativeCount(narrativeCount + 1);
  }

  const handleNarrativeClose = () => {
    setActiveNarrativeEvent(null);
  };

  // The run is launched from Tanaka's dialogue; closing it here stops that
  // panel resurfacing over the post-credits station.
  const handleStartPavonisRun = useCallback(() => {
    setActivePanel(null);
    setActivePanelNpcId(null);
    setViewMode(VIEW_MODES.PAVONIS_RUN);
  }, []);

  const handlePavonisComplete = () => {
    game.markVictory();
    setViewMode(VIEW_MODES.EPILOGUE);
  };

  const handleCreditsComplete = useCallback(() => {
    game.setNarrativeFlag('post_credits');
    // Reset Yumi's interaction counter so the full dialogue progression
    // (rounds 0→1→2→loop) is available from the start
    game.resetNPCInteractions('yumi_delta_pavonis');
    setPostCredits(true);
    setViewMode(VIEW_MODES.STATION);
  }, [game]);

  const handleReturnToTitle = () => {
    handleClosePanel();
    setPostCredits(false);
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
  }, [game]);

  return (
    <ErrorBoundary>
      <div>
        {viewMode !== VIEW_MODES.TITLE &&
          viewMode !== VIEW_MODES.SHIP_NAMING && (
            <a href="#main-content" className={styles.skipLink}>
              Skip to main content
            </a>
          )}

        {/* Outside the game-only tree so errors on the title screen are shown too */}
        <NotificationContainer />
        {/* Loading a save unlocks achievements before the game view mounts */}
        <AchievementToast />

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
              <StarmapProvider value={starmapMethods}>
                {/* Starmap is always rendered (z-index 0) */}
                <ErrorBoundary>
                  <StarMapCanvas
                    ref={starmapRef}
                    onSystemSelected={handleSystemSelected}
                    onSystemDeselected={handleSystemDeselected}
                    onStarmapMethodsReady={(methods) => {
                      setStarmapMethods(methods);
                    }}
                  />
                </ErrorBoundary>

                {/* HUD is always rendered */}
                <nav aria-label="Game HUD">
                  <HUD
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
                      {postCredits ? (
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
                      {activePanel && (
                        <PanelContainer
                          activePanel={activePanel}
                          npcId={activePanelNpcId}
                          onClose={handleClosePanel}
                        />
                      )}
                    </>
                  )}

                  {/* The build-flag check repeats initDevMode's so production
                      builds drop the dev admin code, not just hide it */}
                  {import.meta.env.DEV && devMode && (
                    <button
                      id="dev-admin-btn"
                      className={styles.devAdminBtn}
                      onClick={handleOpenDevAdmin}
                      style={{ display: 'flex' }}
                      aria-label="Developer admin panel"
                    >
                      ⚙
                    </button>
                  )}

                  {/* Dev admin panel (only rendered in dev mode when open) */}
                  {import.meta.env.DEV && devMode && showDevAdmin && (
                    <DevAdminPanel onClose={handleCloseDevAdmin} />
                  )}

                  {/* System panel (rendered when viewing a system) */}
                  {showSystemPanel && (
                    <SystemPanel
                      viewingSystemId={viewingSystemId}
                      onClose={handleCloseSystemPanel}
                      onJumpStart={handleJumpStart}
                      onJumpComplete={handleJumpComplete}
                    />
                  )}

                  {/* Encounter panels (rendered when an encounter is active) */}
                  <ErrorBoundary>
                    {viewMode === VIEW_MODES.ENCOUNTER &&
                      currentEncounter &&
                      !encounterOutcome && (
                        <>
                          {currentEncounter.type === 'pirate' &&
                            encounterPhase === 'initial' && (
                              <PirateEncounterPanel
                                encounter={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                                onClose={handleEncounterClose}
                                escalated={combatContext?.escalated || false}
                              />
                            )}
                          {currentEncounter.type === 'pirate' &&
                            encounterPhase === 'combat' && (
                              <CombatPanel
                                combat={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                                onClose={handleEncounterClose}
                                fleeContext={combatContext}
                              />
                            )}
                          {currentEncounter.type === 'pirate' &&
                            encounterPhase === 'negotiation' && (
                              <NegotiationPanel
                                encounter={currentEncounter.encounter}
                                onChoice={handleEncounterChoice}
                                onClose={handleEncounterClose}
                              />
                            )}
                          {currentEncounter.type === 'inspection' && (
                            <InspectionPanel
                              inspection={currentEncounter.encounter}
                              onChoice={handleEncounterChoice}
                              onClose={handleEncounterClose}
                            />
                          )}
                          {currentEncounter.type === 'mechanical_failure' && (
                            <MechanicalFailurePanel
                              failure={currentEncounter.encounter}
                              onChoice={handleEncounterChoice}
                              onClose={handleEncounterClose}
                            />
                          )}
                          {currentEncounter.type === 'distress_call' && (
                            <DistressCallPanel
                              distressCall={currentEncounter.encounter}
                              onChoice={handleEncounterChoice}
                              onClose={handleEncounterClose}
                            />
                          )}
                        </>
                      )}

                    {/* Outcome panel (shown after encounter choice is resolved) */}
                    {viewMode === VIEW_MODES.ENCOUNTER && encounterOutcome && (
                      <OutcomePanel
                        outcome={encounterOutcome}
                        encounter={currentEncounter}
                        onContinue={handleOutcomeContinue}
                        onClose={handleOutcomeContinue}
                      />
                    )}
                  </ErrorBoundary>

                  {/* Narrative event overlay (renders on top of any view mode) */}
                  {activeNarrativeEvent && (
                    <NarrativeEventPanel
                      // Remount per event: the panel copies its event into state
                      key={narrativeCount}
                      event={activeNarrativeEvent}
                      onClose={handleNarrativeClose}
                    />
                  )}

                  <InstructionsModal
                    isOpen={showInstructions}
                    onClose={() => setShowInstructions(false)}
                    shipName={shipName}
                  />
                </main>
              </StarmapProvider>

              {/* Pavonis Run endgame sequence */}
              {viewMode === VIEW_MODES.PAVONIS_RUN && (
                <PavonisRun
                  onComplete={handlePavonisComplete}
                  onCancel={() => setViewMode(VIEW_MODES.STATION)}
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
          isOpen={Boolean(savesSuspended?.message)}
          onClose={() => {}}
          title="Game open in another tab"
          showCloseButton={false}
        >
          <p>{savesSuspended?.message}</p>
          <button
            className={buttonStyles.menuBtn}
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </Modal>
      </div>
    </ErrorBoundary>
  );
}
