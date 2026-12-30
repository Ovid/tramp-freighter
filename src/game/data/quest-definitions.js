/**
 * @fileoverview The quests' stages, with what each requires and pays.
 * QuestManager runs them.
 */

import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { keyOf, t } from '@i18n/index.js';

/**
 * @type {import('@game/state/game-state').QuestDefinition}
 * @internal
 */
export const TANAKA_QUEST = {
  id: 'tanaka',
  npcId: 'tanaka_barnards',

  stages: [
    {
      stage: 1,
      requirements: {
        npcRep: ['tanaka_barnards', ENDGAME_CONFIG.STAGE_1_REP],
        engineCondition: ENDGAME_CONFIG.STAGE_1_ENGINE,
      },
      objectives: { jumpsCompleted: ENDGAME_CONFIG.STAGE_1_JUMPS },
      rewards: {
        credits: ENDGAME_CONFIG.STAGE_1_REWARD_CREDITS,
        rep: { tanaka_barnards: ENDGAME_CONFIG.STAGE_1_REWARD_REP },
        engineRestore: true,
      },
    },
    {
      stage: 2,
      requirements: {
        npcRep: ['tanaka_barnards', ENDGAME_CONFIG.STAGE_2_REP],
      },
      objectives: { exoticMaterials: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED },
      rewards: {
        credits: ENDGAME_CONFIG.STAGE_2_REWARD_CREDITS,
        rep: { tanaka_barnards: ENDGAME_CONFIG.STAGE_2_REWARD_REP },
        upgrade: 'advanced_sensors',
      },
    },
    {
      stage: 3,
      requirements: {
        npcRep: ['tanaka_barnards', ENDGAME_CONFIG.STAGE_3_REP],
        hullCondition: ENDGAME_CONFIG.STAGE_3_HULL,
        engineCondition: ENDGAME_CONFIG.STAGE_3_ENGINE,
      },
      objectives: {},
      rewards: {
        credits: ENDGAME_CONFIG.STAGE_3_REWARD_CREDITS,
        rep: { tanaka_barnards: ENDGAME_CONFIG.STAGE_3_REWARD_REP },
      },
    },
    {
      stage: 4,
      requirements: {
        npcRep: ['tanaka_barnards', ENDGAME_CONFIG.STAGE_4_REP],
      },
      objectives: { messageDelivered: 1 },
      rewards: {
        rep: { tanaka_barnards: ENDGAME_CONFIG.STAGE_4_REWARD_REP },
      },
    },
    {
      stage: 5,
      requirements: {
        npcRep: ['tanaka_barnards', ENDGAME_CONFIG.STAGE_5_REP],
        debt: 0,
        credits: ENDGAME_CONFIG.VICTORY_CREDITS,
        hullCondition: ENDGAME_CONFIG.STAGE_5_HULL,
        engineCondition: ENDGAME_CONFIG.STAGE_5_ENGINE,
      },
      objectives: {},
      rewards: {
        upgrade: 'range_extender',
      },
    },
  ],
};

export const ALL_QUESTS = [TANAKA_QUEST];

/**
 * Returns the stage's name in the active language.
 * @param {string} questId
 * @param {number} stage
 * @returns {string}
 */
export function questStageName(questId, stage) {
  return t(keyOf(`quest.${questId}.stage`, stage));
}
