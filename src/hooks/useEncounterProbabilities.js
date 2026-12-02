import { useGame } from '@context/GameContext';

/**
 * Custom hook for encounter probability calculations
 *
 * Provides encounter probability calculations through the Bridge Pattern.
 * Calculates pirate and inspection chances for a given system and game state.
 *
 * @param {number} systemId - System ID to calculate probabilities for
 * @param {import('@game/state/game-state').EncounterOddsState | null} gameState - Ship and player data
 * @returns {{pirateChance: number, inspectionChance: number}}
 */
export function useEncounterProbabilities(systemId, gameState) {
  const game = useGame();

  if (!gameState) {
    return { pirateChance: 0, inspectionChance: 0 };
  }

  const pirateChance = game.calculatePirateEncounterChance(systemId, gameState);

  const inspectionChance = game.calculateInspectionChance(systemId, gameState);

  return { pirateChance, inspectionChance };
}
