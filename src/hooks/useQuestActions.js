import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} QuestActions
 * @property {GameCoordinator['getQuestStage']} getQuestStage
 * @property {GameCoordinator['advanceQuest']} advanceQuest
 * @property {GameCoordinator['isQuestComplete']} isQuestComplete
 * @property {GameCoordinator['getQuestState']} getQuestState
 * @property {GameCoordinator['canStartQuestStage']} canStartQuestStage
 * @property {GameCoordinator['checkQuestObjectives']} checkQuestObjectives
 * @property {GameCoordinator['getNarrativeFlags']} getNarrativeFlags
 * @property {GameCoordinator['getEpilogueData']} getEpilogueData
 * @property {GameCoordinator['getEpilogueStats']} getEpilogueStats
 */

/**
 * Hook providing quest and narrative game actions.
 *
 * @returns {QuestActions} Quest action methods
 */
export function useQuestActions() {
  const game = useGame();

  return useMemo(
    () => ({
      getQuestStage: (questId) => game.getQuestStage(questId),
      advanceQuest: (questId) => game.advanceQuest(questId),
      isQuestComplete: (questId) => game.isQuestComplete(questId),
      getQuestState: (questId) => game.getQuestState(questId),
      canStartQuestStage: (questId, stage) =>
        game.canStartQuestStage(questId, stage),
      checkQuestObjectives: (questId) => game.checkQuestObjectives(questId),
      getNarrativeFlags: () => game.getNarrativeFlags(),
      getEpilogueData: () => game.getEpilogueData(),
      getEpilogueStats: () => game.getEpilogueStats(),
    }),
    [game]
  );
}
