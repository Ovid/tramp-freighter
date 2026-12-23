/** @fileoverview Previews a jump: its cost, and whether it is allowed. */

import { useGame } from '@context/GameContext';
import { PREVIEW_JUMP_EVENTS } from '@game/state/managers/navigation.js';

import { useGameEvents } from './useGameEvent';

/**
 * Custom hook for jump validation
 *
 * Previews a jump from the current system through the Bridge Pattern. The
 * jump itself validates through the same preview, so the panel shows exactly
 * what the jump will charge.
 *
 * @param {number} targetSystemId - Target system ID
 * @returns Validation result: { valid, reason, code, fuelCost, distance, jumpTime }
 */
export function useJumpValidation(targetSystemId) {
  const game = useGame();
  useGameEvents(PREVIEW_JUMP_EVENTS);

  return game.previewJump(targetSystemId);
}
