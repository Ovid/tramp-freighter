/**
 * @fileoverview The dialogue panel's way to read the current conversation and
 * act on it.
 */

import { useCallback, useEffect, useRef } from 'react';

import { useGame } from '@context/GameContext.jsx';
import { EVENT_NAMES } from '@game/event-names.js';

import { useInGameEvent } from './useGameEvent.js';
import { useT } from './useLocale.js';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * The current conversation, and actions on it. startDialogue and selectChoice
 * report a failure in their result instead of throwing; the conversation itself
 * changes only through `dialogueState`.
 */
export function useDialogue() {
  const game = useGame();
  const dialogueState = useInGameEvent(EVENT_NAMES.DIALOGUE_CHANGED);

  // The open node's text was built when it opened, for the language, name, and
  // form of address of that moment
  const t = useT();
  const toldWith = useRef(t);
  useEffect(() => {
    if (toldWith.current === t) return;
    toldWith.current = t;
    game.retellDialogue();
  }, [game, t]);

  const startDialogue = useCallback(
    /**
     * @param {string} npcId
     * @param {string} nodeId
     * @returns {boolean} Whether the dialogue started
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
     * @param {string} npcId
     * @param {number} choiceIndex
     * @param {Parameters<GameCoordinator['selectDialogueChoice']>[2]} [options] - e.g. { selections } for picker choices
     * @returns {{success: boolean, reason?: string|null, message?: string, warning?: string}}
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
    /** Ends the conversation without choosing anything. */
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
