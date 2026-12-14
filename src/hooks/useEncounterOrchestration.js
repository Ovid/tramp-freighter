import { useCallback, useEffect, useRef, useState } from 'react';

import { VIEW_MODES } from '@/view-modes.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { transformOutcomeForDisplay } from '@hooks/encounter-outcome-display';
import { useGameEvent } from '@hooks/useGameEvent.js';

const ENCOUNTER_FAILED_MESSAGE =
  'Something went wrong with this encounter, so it has been dismissed.';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').EncounterData} EncounterData */
/**
 * Why combat started other than by choice: a failed flee. Not saved, so a
 * reload shows the combat screen without it.
 * @typedef {{fleeAttemptFailed: true, hullDamage: number, description: string}} CombatContext
 */

/**
 * Shows the game's open encounter. The game owns the encounter, its phase
 * and its routing (chooseEncounterOption); this hook owns only what is on
 * screen: the outcome, the flee-failed line, and when the encounter view
 * appears during a jump.
 *
 * @param {GameCoordinator} game
 * @param {ReturnType<typeof import('@hooks/useNotification').useNotification>|null} notificationCtx
 */
export function useEncounterOrchestration(game, notificationCtx) {
  const openEncounter = useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED);
  const [outcomeScreen, setOutcomeScreen] = useState(
    /** @type {{display: ReturnType<typeof transformOutcomeForDisplay>, encounter: EncounterData}|null} */ (
      null
    )
  );
  const [combatContext, setCombatContext] = useState(
    /** @type {CombatContext|null} */ (null)
  );

  const jumpInProgressRef = useRef(false);
  const revealPendingRef = useRef(false);
  // App.jsx registers its setViewMode here, so the hook can request
  // ENCOUNTER/ORBIT transitions without owning viewMode state
  const setViewModeRef = useRef(
    /** @type {((mode: string) => void)|null} */ (null)
  );

  /** @param {string} mode */
  const setViewMode = (mode) => setViewModeRef.current?.(mode);

  const registerSetViewMode = useCallback(
    /** @param {(mode: string) => void} fn */
    (fn) => {
      setViewModeRef.current = fn;
    },
    []
  );

  const reveal = useCallback(() => {
    revealPendingRef.current = false;
    // The last outcome can still be up: the player may jump or dock from it
    setOutcomeScreen(null);
    setCombatContext(null);
    setViewModeRef.current?.(VIEW_MODES.ENCOUNTER);
  }, []);

  /** @param {{salvageMessages: string[]}} applied */
  const showSalvage = (applied) => {
    applied.salvageMessages.forEach((msg) => notificationCtx?.showInfo(msg));
  };

  /** Leave the encounter view after the game has closed the encounter */
  const leaveEncounter = () => {
    setOutcomeScreen(null);
    setCombatContext(null);
    setViewMode(VIEW_MODES.ORBIT);
  };

  /** @param {string} choice */
  const handleEncounterChoice = (choice) => {
    try {
      showResult(choice, game.chooseEncounterOption(choice));
    } catch (error) {
      console.error('Encounter resolution failed:', error);
      // A failed resolution has closed it already. A failed display may
      // not have, and an open encounter off screen blocks every jump.
      if (game.getOpenEncounter()) game.abandonEncounter();
      leaveEncounter();
      notificationCtx?.showError(ENCOUNTER_FAILED_MESSAGE);
    }
  };

  /**
   * @param {string} choice
   * @param {import('@game/state/game-state').EncounterChoiceResult} result
   */
  const showResult = (choice, result) => {
    // The panel's gate should have kept this choice off; nothing changed
    if ('refused' in result) {
      notificationCtx?.showError(result.reason);
      return;
    }
    switch (result.kind) {
      case 'phase':
        return;
      case 'continued':
        showSalvage(result.applied);
        setCombatContext({
          fleeAttemptFailed: true,
          hullDamage: result.outcome.costs?.hull ?? 0,
          description: result.outcome.description,
        });
        return;
      case 'escalated':
        // Shows the pirate the player negotiated with, before escalation
        setOutcomeScreen({
          display: transformOutcomeForDisplay(
            result.outcome,
            'pirate',
            choice,
            result.encounter.type === 'pirate'
              ? { threatLevel: result.encounter.encounter.threatLevel }
              : {}
          ),
          encounter: result.encounter,
        });
        return;
      case 'resolved': {
        showSalvage(result.applied);
        const display = transformOutcomeForDisplay(
          result.outcome,
          result.encounter.type,
          choice,
          result.applied
        );
        // The failed flee before this choice hit the hull too; the outcome
        // covers the whole encounter, not only its last step
        if (combatContext?.hullDamage) {
          display.resourceChanges.hull =
            (display.resourceChanges.hull ?? 0) - combatContext.hullDamage;
        }
        setOutcomeScreen({ display, encounter: result.encounter });
        return;
      }
    }
  };

  const handleOutcomeContinue = () => {
    setOutcomeScreen(null);
    // An escalated pirate is still open: back to its first screen
    if (!openEncounter) leaveEncounter();
  };

  /**
   * A panel threw while rendering. The encounter is saved, so leaving it
   * open would crash again on every reload.
   *
   * @param {unknown} error
   */
  const handleEncounterCrash = (error) => {
    console.error('Encounter panel failed:', error);
    game.abandonEncounter();
    leaveEncounter();
    notificationCtx?.showError(ENCOUNTER_FAILED_MESSAGE);
  };

  const handleJumpStart = () => {
    jumpInProgressRef.current = true;
  };

  const handleJumpComplete = () => {
    jumpInProgressRef.current = false;
    // Fallback for an animation that never reported its near-end point
    if (revealPendingRef.current) reveal();
  };

  useEffect(() => {
    const onTriggered = () => {
      if (jumpInProgressRef.current) revealPendingRef.current = true;
      else reveal();
    };
    const onNearEnd = () => {
      if (revealPendingRef.current) reveal();
    };
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
    game.subscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    return () => {
      game.unsubscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
      game.unsubscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    };
  }, [game, reveal]);

  return {
    currentEncounter: openEncounter?.encounter ?? null,
    encounterPhase: openEncounter?.phase ?? 'initial',
    escalated: openEncounter?.escalated ?? false,
    encounterOutcome: outcomeScreen?.display ?? null,
    outcomeEncounter: outcomeScreen?.encounter ?? null,
    combatContext,
    handleEncounterChoice,
    handleOutcomeContinue,
    handleEncounterCrash,
    handleJumpStart,
    handleJumpComplete,
    jumpInProgressRef,
    registerSetViewMode,
  };
}
