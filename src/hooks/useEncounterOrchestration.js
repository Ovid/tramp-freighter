import { useCallback, useEffect, useRef, useState } from 'react';

import { VIEW_MODES } from '@/view-modes.js';
import { EVENT_NAMES } from '@game/constants.js';
import { escalateEncounter } from '@game/utils/danger-utils.js';

import { transformOutcomeForDisplay } from '@features/danger/transformOutcome';

const ENCOUNTER_FAILED_MESSAGE =
  'Something went wrong with this encounter, so it has been dismissed.';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */
/** @typedef {import('@game/state/game-state').EncounterData} EncounterData */
/**
 * Why combat started other than by choice: a failed negotiation or a failed flee
 * @typedef {{escalated: true, fleeAttemptFailed?: undefined}
 *   | {escalated?: undefined, fleeAttemptFailed: true, hullDamage: number, description: string}} CombatContext
 */

/**
 * Orchestrates encounter state machine, buffering, and resolution logic.
 *
 * Extracted from App.jsx to isolate encounter concerns. Manages the full
 * encounter lifecycle: triggering, phase routing (initial/combat/negotiation),
 * outcome display, jump buffering, and cleanup.
 *
 * @param {GameCoordinator} game
 * @param {ReturnType<typeof import('@hooks/useNotification').useNotification>|null} notificationCtx
 * @param {EncounterData|null} encounterEvent - Latest encounter event from useGameEvent
 * @returns Encounter state, handlers, and jump coordination
 */
export function useEncounterOrchestration(
  game,
  notificationCtx,
  encounterEvent
) {
  const [currentEncounter, setCurrentEncounter] = useState(
    /** @type {EncounterData|null} */ (null)
  );
  const [encounterOutcome, setEncounterOutcome] = useState(
    /** @type {ReturnType<typeof transformOutcomeForDisplay>|null} */ (null)
  );
  const [encounterPhase, setEncounterPhase] = useState('initial');
  const [combatContext, setCombatContext] = useState(
    /** @type {CombatContext|null} */ (null)
  );

  const lastHandledEncounter = useRef(/** @type {EncounterData|null} */ (null));
  const jumpInProgressRef = useRef(false);
  const pendingEncounterRef = useRef(/** @type {EncounterData|null} */ (null));

  // App.jsx registers its setViewMode via this ref so the hook can
  // request ENCOUNTER/ORBIT transitions without owning viewMode state.
  const setViewModeRef = useRef(
    /** @type {((mode: string) => void)|null} */ (null)
  );

  /** @param {string} mode */
  const setViewMode = (mode) => {
    if (setViewModeRef.current) {
      setViewModeRef.current(mode);
    }
  };

  const registerSetViewMode = useCallback(
    /**
     * Register App.jsx's setViewMode so the hook can drive view transitions.
     * Call once from App.jsx after creating the hook.
     *
     * @param {(mode: string) => void} fn
     */
    (fn) => {
      setViewModeRef.current = fn;
    },
    []
  );

  /** @param {EncounterData} encounterData */
  const handleEncounterTriggered = (encounterData) => {
    setCurrentEncounter(encounterData);
    setEncounterPhase('initial');
    setViewMode(VIEW_MODES.ENCOUNTER);
  };

  /** @param {Parameters<GameCoordinator['applyEncounterOutcome']>[0]} outcome */
  const handleApplyOutcome = (outcome) => {
    const result = game.applyEncounterOutcome(outcome);
    if (result.salvageMessages.length > 0 && notificationCtx) {
      result.salvageMessages.forEach((msg) => notificationCtx.showInfo(msg));
    }
    return result;
  };

  // A failed resolution can't be retried safely, so drop the encounter and
  // say so rather than leaving the player in orbit wondering what happened
  /**
   * @param {string} logLabel
   * @param {unknown} error
   */
  const abandonEncounter = (logLabel, error) => {
    console.error(logLabel, error);
    setCurrentEncounter(null);
    setEncounterOutcome(null);
    setEncounterPhase('initial');
    setViewMode(VIEW_MODES.ORBIT);
    notificationCtx?.showError(ENCOUNTER_FAILED_MESSAGE);
  };

  /** @param {string} choice */
  const handleEncounterChoice = (choice) => {
    if (!currentEncounter) return;

    // Flee from initial panel resolves immediately via evasive maneuvers
    if (
      currentEncounter.type === 'pirate' &&
      encounterPhase === 'initial' &&
      choice === 'flee'
    ) {
      try {
        const outcome = game.resolveCombatChoice(
          currentEncounter.encounter,
          'evasive'
        );
        if ('refused' in outcome) {
          notificationCtx?.showError(outcome.reason);
          return;
        }
        const applied = handleApplyOutcome(outcome);
        if (outcome.success) {
          const displayOutcome = transformOutcomeForDisplay(
            outcome,
            'pirate',
            'flee',
            applied
          );
          setEncounterOutcome(displayOutcome);
        } else {
          setCombatContext({
            fleeAttemptFailed: true,
            hullDamage: outcome.costs?.hull ?? 0,
            description: outcome.description,
          });
          setEncounterPhase('combat');
        }
      } catch (error) {
        abandonEncounter('Flee resolution failed:', error);
      }
      return;
    }

    // Two-step pirate encounter: route to sub-panels
    if (currentEncounter.type === 'pirate' && encounterPhase === 'initial') {
      if (choice === 'fight') {
        setEncounterPhase('combat');
        return;
      }
      if (choice === 'negotiate') {
        setEncounterPhase('negotiation');
        return;
      }
      // Surrender resolves immediately (falls through)
    }

    try {
      // Route combat/negotiation sub-choices to their specific resolvers
      let outcome;
      // Only a pirate encounter has combat and negotiation phases
      if (encounterPhase === 'combat' && currentEncounter.type === 'pirate') {
        // 'flee' from combat/negotiation sub-panels maps to evasive maneuvers
        const combatChoice = choice === 'flee' ? 'evasive' : choice;
        outcome = game.resolveCombatChoice(
          currentEncounter.encounter,
          combatChoice
        );
      } else if (
        encounterPhase === 'negotiation' &&
        currentEncounter.type === 'pirate'
      ) {
        if (choice === 'flee') {
          // Breaking off negotiation to flee triggers evasive maneuvers
          outcome = game.resolveCombatChoice(
            currentEncounter.encounter,
            'evasive'
          );
        } else {
          outcome = game.resolveNegotiation(currentEncounter.encounter, choice);
        }
      } else {
        outcome = game.resolveEncounter(currentEncounter, choice);
      }

      // The panel's gate should have kept this choice off. The game changed
      // nothing, so the player stays on the choice screen and picks again.
      if ('refused' in outcome && outcome.refused) {
        notificationCtx?.showError(outcome.reason);
        return;
      }

      // Failed negotiation escalates to combat — skip applying empty outcome
      if ('escalate' in outcome && outcome.escalate) {
        // The escalation itself waits for Continue, so the Outcome panel
        // shows the pirate the player just negotiated with
        const displayOutcome = transformOutcomeForDisplay(
          outcome,
          currentEncounter.type,
          choice,
          currentEncounter.type === 'pirate'
            ? { threatLevel: currentEncounter.encounter.threatLevel }
            : {}
        );
        setEncounterOutcome(displayOutcome);
        setEncounterPhase('escalated_combat');
        return;
      }

      // Apply the resolution outcome to game state
      const applied = handleApplyOutcome(outcome);

      // Transform for OutcomePanel display
      const displayOutcome = transformOutcomeForDisplay(
        outcome,
        currentEncounter.type,
        choice,
        applied
      );

      // Show OutcomePanel (stay in ENCOUNTER mode)
      setEncounterOutcome(displayOutcome);
      setEncounterPhase('initial');
    } catch (error) {
      abandonEncounter('Encounter resolution failed:', error);
    }
  };

  const handleEncounterClose = () => {
    setCurrentEncounter(null);
    setEncounterPhase('initial');
    setCombatContext(null);
    setViewMode(VIEW_MODES.ORBIT);
  };

  const handleOutcomeContinue = () => {
    if (
      encounterPhase === 'escalated_combat' &&
      currentEncounter?.type === 'pirate'
    ) {
      // Transition from negotiation failure to encounter panel with negotiate disabled
      setCurrentEncounter({
        ...currentEncounter,
        encounter: escalateEncounter(currentEncounter.encounter),
      });
      setEncounterOutcome(null);
      setEncounterPhase('initial');
      setCombatContext({ escalated: true });
      return;
    }
    setCurrentEncounter(null);
    setEncounterOutcome(null);
    setEncounterPhase('initial');
    setCombatContext(null);
    setViewMode(VIEW_MODES.ORBIT);
  };

  // Jump coordination (encounter-related only)
  const handleJumpStart = () => {
    jumpInProgressRef.current = true;
  };

  const handleJumpComplete = () => {
    jumpInProgressRef.current = false;
    // Safety fallback: show any encounter that wasn't revealed by near-end event
    if (pendingEncounterRef.current) {
      handleEncounterTriggered(pendingEncounterRef.current);
      pendingEncounterRef.current = null;
    }
  };

  // Listen for encounter events (only process each event once)
  // During jump animations, buffer the encounter and wait for the near-end signal
  useEffect(() => {
    if (
      encounterEvent &&
      !currentEncounter &&
      encounterEvent !== lastHandledEncounter.current
    ) {
      lastHandledEncounter.current = encounterEvent;
      if (jumpInProgressRef.current) {
        // Buffer encounter — will be shown when animation nears completion
        pendingEncounterRef.current = encounterEvent;
      } else {
        handleEncounterTriggered(encounterEvent);
      }
    }
    // handleEncounterTriggered is stable within each render; the effect only
    // needs to re-run when the event or current encounter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounterEvent, currentEncounter]);

  // Reveal buffered encounter when jump animation nears completion
  useEffect(() => {
    if (!game) return;

    const handleAnimationNearEnd = () => {
      if (pendingEncounterRef.current) {
        handleEncounterTriggered(pendingEncounterRef.current);
        pendingEncounterRef.current = null;
      }
    };

    game.subscribe(EVENT_NAMES.JUMP_ANIMATION_NEAR_END, handleAnimationNearEnd);
    return () =>
      game.unsubscribe(
        EVENT_NAMES.JUMP_ANIMATION_NEAR_END,
        handleAnimationNearEnd
      );
    // handleEncounterTriggered is defined in the hook body and only sets state;
    // adding it would cause unnecessary resubscriptions on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  return {
    // State
    currentEncounter,
    encounterOutcome,
    encounterPhase,
    combatContext,
    // Handlers
    handleEncounterTriggered,
    handleEncounterChoice,
    handleEncounterClose,
    handleOutcomeContinue,
    // Jump coordination
    handleJumpStart,
    handleJumpComplete,
    jumpInProgressRef,
    // Derived
    isEncounterActive: currentEncounter !== null,
    // View mode integration (App.jsx registers its setViewMode here)
    registerSetViewMode,
  };
}
