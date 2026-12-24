/**
 * @fileoverview The dialogue panel's way to read the current conversation and
 * act on it.
 */

import { useCallback, useEffect, useRef } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES } from '@game/event-names.js';

import { useInGameEvent } from './useGameEvent.js';
import { useLocale } from './useLocale.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Custom hook for dialogue system interactions.
 *
 * This hook implements the Bridge Pattern for dialogue management by:
 * 1. Subscribing to dialogue state changes via useInGameEvent
 * 2. Providing dialogue actions that report failures as results, not throws
 * 3. Ensuring React components never directly call GameCoordinator methods
 *
 * @returns Dialogue state and actions
 *
 * @example
 * function DialoguePanel() {
 *   const { dialogueState, startDialogue, selectChoice, clearDialogue } = useDialogue();
 *
 *   const handleStartConversation = () => {
 *     startDialogue('wei_chen');
 *   };
 *
 *   return (
 *     <div>
 *       {dialogueState.isActive && (
 *         <div>{dialogueState.display.text}</div>
 *       )}
 *     </div>
 *   );
 * }
 */
export function useDialogue() {
  const game = useGame();
  const dialogueState = useInGameEvent(EVENT_NAMES.DIALOGUE_CHANGED);

  // The open node's text was built in the language it opened in
  const locale = useLocale();
  const toldIn = useRef(locale);
  useEffect(() => {
    if (toldIn.current === locale) return;
    toldIn.current = locale;
    game.retellDialogue();
  }, [game, locale]);

  const startDialogue = useCallback(
    /**
     * Start dialogue with an NPC
     *
     * The dialogue state updates are handled through the event system, not
     * through the return value.
     *
     * @param {string} npcId - NPC identifier
     * @param {string} nodeId - Dialogue node identifier (defaults to 'greeting')
     * @returns {boolean} Success status (true if dialogue started)
     */
    (npcId, nodeId = 'greeting') => {
      try {
        game.startDialogue(npcId, nodeId);
        return true;
      } catch (error) {
        console.error('Failed to start dialogue:', error);
        return false;
      }
    },
    [game]
  );

  const selectChoice = useCallback(
    /**
     * Select a dialogue choice and advance conversation
     *
     * The dialogue state updates are handled through the event system, not
     * through the return value.
     *
     * @param {string} npcId - NPC identifier
     * @param {number} choiceIndex - Index of selected choice
     * @param {Parameters<GameCoordinator['selectDialogueChoice']>[2]} [options] - e.g. { selections } for picker choices
     * @returns {{success: boolean, reason?: string, message?: string, warning?: string}}
     */
    (npcId, choiceIndex, options) => {
      try {
        return game.selectDialogueChoice(npcId, choiceIndex, options);
      } catch (error) {
        console.error('Failed to select dialogue choice:', error);
        return { success: false };
      }
    },
    [game]
  );

  const clearDialogue = useCallback(
    /**
     * Clear current dialogue state
     *
     * Immediately clears the dialogue state and updates UI through event system.
     */
    () => {
      game.clearDialogueState();
    },
    [game]
  );

  return {
    dialogueState,
    startDialogue,
    selectChoice,
    clearDialogue,
  };
}
