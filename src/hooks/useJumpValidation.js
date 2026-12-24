/** @fileoverview Previews a jump: its cost, and whether it is allowed. */

import { useGame } from '@context/GameContext';
import { PREVIEW_JUMP_EVENTS } from '@game/state/managers/navigation.js';

import { useGameEvents } from './useGameEvent';

/**
 * NavigationManager's previewJump from the current system, kept up to date.
 *
 * @param {number} targetSystemId
 */
export function useJumpValidation(targetSystemId) {
  const game = useGame();
  useGameEvents(PREVIEW_JUMP_EVENTS);

  return game.previewJump(targetSystemId);
}
