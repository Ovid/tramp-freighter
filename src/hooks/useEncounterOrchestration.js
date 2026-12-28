/**
 * @fileoverview Runs an encounter's screens, from the first panel to its
 * outcome.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { playSound } from '@/sound/index.js';
import { VIEW_MODES } from '@/view-modes.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { transformOutcomeForDisplay } from '@hooks/encounter-outcome-display';
import { useGameEvent } from '@hooks/useGameEvent.js';
import { useT } from '@hooks/useLocale.js';
import { t } from '@i18n/index.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').EncounterData} EncounterData */
/**
 * The outcome on screen, as the game reported it
 * @typedef {object} OutcomeScreen
 * @property {import('@game/state/game-state').ResolvedOutcome} outcome
 * @property {string} encounterType
 * @property {string} choice
 * @property {Parameters<typeof transformOutcomeForDisplay>[3]} applied
 * @property {number} fleeHullDamage - What a failed flee before the choice
 *   took from the hull
 * @property {EncounterData} encounter
 */

/**
 * @param {OutcomeScreen} screen
 */
function drawOutcome({
  outcome,
  encounterType,
  choice,
  applied,
  fleeHullDamage,
}) {
  const display = transformOutcomeForDisplay(
    outcome,
    encounterType,
    choice,
    applied
  );
  if (fleeHullDamage) {
    display.resourceChanges.hull =
      (display.resourceChanges.hull ?? 0) - fleeHullDamage;
  }
  return display;
}
/**
 * Why combat started other than by choice: a failed flee, saved with the
 * open encounter.
 * @typedef {{fleeAttemptFailed: true, hullDamage: number}} CombatContext
 */

/**
 * Shows the game's open encounter. The game owns the encounter, its phase
 * and its routing (chooseEncounterOption); this hook owns only what is on
 * screen: the outcome, the flee-failed line, and when the encounter view
 * appears during a jump. The caller must pass its setViewMode to the returned
 * registerSetViewMode, or the view never moves to or from ENCOUNTER.
 *
 * @param {GameCoordinator} game
 * @param {ReturnType<typeof import('@hooks/useNotification').useNotification>|null} notificationCtx
 */
export function useEncounterOrchestration(game, notificationCtx) {
  const openEncounter = useGameEvent(EVENT_NAMES.ENCOUNTER_CHANGED);
  // The outcome is kept as the game reported it and drawn each render, so
  // its text follows a language switch and a new name
  useT();
  const [outcomeScreen, setOutcomeScreen] = useState(
    /** @type {OutcomeScreen|null} */ (null)
  );
  /** @type {CombatContext|null} */
  const combatContext = openEncounter?.fleeFailed
    ? { fleeAttemptFailed: true, ...openEncounter.fleeFailed }
    : null;

  const revealPendingRef = useRef(false);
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
    // The last outcome can still be up when the dev panel starts an encounter
    setOutcomeScreen(null);
    setViewModeRef.current?.(VIEW_MODES.ENCOUNTER);
    playSound('alert');
  }, []);

  /** @param {{salvageMessages: string[]}} applied */
  const showSalvage = (applied) => {
    applied.salvageMessages.forEach((msg) => notificationCtx?.showInfo(msg));
  };

  /** Leave the encounter view after the game has closed the encounter */
  const leaveEncounter = () => {
    setOutcomeScreen(null);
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
      notificationCtx?.showError(t('app.encounterOrchestration.failed'));
    }
  };

  /** @param {OutcomeScreen} screen */
  const showOutcome = (screen) => {
    // Drawn once here so a display that fails, fails where
    // handleEncounterChoice catches it and leaves the encounter
    drawOutcome(screen);
    setOutcomeScreen(screen);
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
        // The game saved the failed flee on the open encounter
        showSalvage(result.applied);
        return;
      case 'lost':
        // The loss screen replaces the outcome
        leaveEncounter();
        return;
      case 'escalated':
        // Shows the pirate the player negotiated with, before escalation
        showOutcome({
          outcome: result.outcome,
          encounterType: 'pirate',
          choice,
          applied:
            result.encounter.type === 'pirate'
              ? { threatLevel: result.encounter.encounter.threatLevel }
              : {},
          fleeHullDamage: 0,
          encounter: result.encounter,
        });
        return;
      case 'resolved':
        showSalvage(result.applied);
        showOutcome({
          outcome: result.outcome,
          encounterType: result.encounter.type,
          choice,
          applied: result.applied,
          // The failed flee before this choice hit the hull too; the
          // outcome covers the whole encounter, not only its last step
          fleeHullDamage: combatContext?.hullDamage ?? 0,
          encounter: result.encounter,
        });
        return;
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
    notificationCtx?.showError(t('app.encounterOrchestration.failed'));
  };

  useEffect(() => {
    const onTriggered = () => {
      // Held back while the jump plays out, so it appears near its end
      if (game.isJumping()) revealPendingRef.current = true;
      else reveal();
    };
    const onNearEnd = () => {
      if (revealPendingRef.current) reveal();
    };
    /** @param {boolean} jumping */
    const onJumpingChanged = (jumping) => {
      // Fallback for an animation that never reported its near-end point
      if (!jumping && revealPendingRef.current) reveal();
    };
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
    game.subscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    game.subscribe(EVENT_NAMES.JUMPING_CHANGED, onJumpingChanged);
    return () => {
      game.unsubscribe(EVENT_NAMES.JUMPING_CHANGED, onJumpingChanged);
      game.unsubscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, onTriggered);
      game.unsubscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, onNearEnd);
    };
  }, [game, reveal]);

  return {
    currentEncounter: openEncounter?.encounter ?? null,
    encounterPhase: openEncounter?.phase ?? 'initial',
    escalated: openEncounter?.escalated ?? false,
    encounterOutcome: outcomeScreen && drawOutcome(outcomeScreen),
    outcomeEncounter: outcomeScreen?.encounter ?? null,
    combatContext,
    handleEncounterChoice,
    handleOutcomeContinue,
    handleEncounterCrash,
    registerSetViewMode,
  };
}
