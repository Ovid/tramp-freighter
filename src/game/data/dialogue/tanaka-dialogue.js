/**
 * @fileoverview Yuki Tanaka's dialogue tree, which carries the game's main
 * quest. Her sister Yumi, met after the credits, is in yumi-tanaka.js.
 */

import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { SeededRandom, withGameSeed } from '@game/utils/seeded-random.js';
import { t } from '@i18n/index.js';

/**
 * Tanaka's line for each requirement the quest manager can report.
 * @type {Record<import('@game/state/game-state').TanakaRequirementKey, import('@i18n/index.js').MessageKey>}
 */
const REQUIREMENT_HINTS = {
  engine: 'dialogue.tanaka_barnards.hint.engine',
  hull: 'dialogue.tanaka_barnards.hint.hull',
  debt: 'dialogue.tanaka_barnards.hint.debt',
  credits: 'dialogue.tanaka_barnards.hint.credits',
  rep: 'dialogue.tanaka_barnards.hint.rep',
};

/**
 * @param {import('@game/game-dialogue.js').DialogueContext} context
 * @param {number} nextStage
 * @returns {string|null} Tanaka's hint at the first unmet requirement
 */
function getRequirementHint(context, nextStage) {
  const [first] = context.getUnmetRequirements('tanaka', nextStage);
  return first
    ? t(REQUIREMENT_HINTS[first], {
        credits: ENDGAME_CONFIG.VICTORY_CREDITS,
        quantity: TANAKA_SUPPLY_CONFIG.QUANTITY,
        days: TANAKA_SUPPLY_CONFIG.COOLDOWN_DAYS,
      })
    : null;
}

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const YUKI_TANAKA_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      if (!context) {
        return t('dialogue.tanaka_barnards.greeting.line.noContext');
      }

      const stage = context.getQuestStage('tanaka');

      // Hint when between stages: rewards claimed but can't start next
      if (stage >= 1 && stage < 5 && context.hasClaimedStageRewards('tanaka')) {
        const nextStage = stage + 1;
        if (!context.canStartQuestStage('tanaka', nextStage)) {
          const hint = getRequirementHint(context, nextStage);
          if (hint) return hint;
        }
      }

      if (stage >= 5) {
        return t('dialogue.tanaka_barnards.greeting.line.ready');
      }
      // A claimed stage has been thanked for already; its completion line
      // would read as if the player had just finished it again
      const claimed = context.hasClaimedStageRewards('tanaka');
      if (stage === 4) {
        if (claimed) {
          return t('dialogue.tanaka_barnards.greeting.line.stage4Claimed');
        }
        const delivered =
          context.getQuestState('tanaka')?.data?.messageDelivered;
        if (delivered) {
          return t('dialogue.tanaka_barnards.greeting.line.stage4Delivered');
        }
        return t('dialogue.tanaka_barnards.greeting.line.stage4Pending');
      }
      if (stage === 3) {
        if (claimed) {
          return t('dialogue.tanaka_barnards.greeting.line.stage3Claimed');
        }
        return t('dialogue.tanaka_barnards.greeting.line.stage3Done');
      }
      if (stage === 2) {
        if (claimed) {
          return t('dialogue.tanaka_barnards.greeting.line.stage2Claimed');
        }
        const exotics =
          context.getQuestState('tanaka')?.data?.exoticMaterials || 0;
        if (exotics >= ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED) {
          return t('dialogue.tanaka_barnards.greeting.line.stage2Done', {
            needed: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED,
          });
        }
        return t('dialogue.tanaka_barnards.greeting.line.stage2Progress', {
          found: exotics,
          needed: ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED,
          distance: ENDGAME_CONFIG.STAGE_2_EXOTIC_DISTANCE,
        });
      }
      if (stage === 1) {
        if (claimed) {
          return t('dialogue.tanaka_barnards.greeting.line.stage1Claimed');
        }
        const jumps =
          context.getQuestState('tanaka')?.data?.jumpsCompleted || 0;
        if (jumps >= ENDGAME_CONFIG.STAGE_1_JUMPS) {
          return t('dialogue.tanaka_barnards.greeting.line.stage1Done');
        }
        return t('dialogue.tanaka_barnards.greeting.line.stage1Progress', {
          remaining: ENDGAME_CONFIG.STAGE_1_JUMPS - jumps,
        });
      }

      // Stage 0 with requirements not met for stage 1
      if (stage === 0 && !context.canStartQuestStage('tanaka', 1)) {
        const hint = getRequirementHint(context, 1);
        if (hint) return hint;
      }

      if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        return t('dialogue.tanaka_barnards.greeting.line.friendly');
      }
      if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return t('dialogue.tanaka_barnards.greeting.line.warm');
      }
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_HIGH) {
        return t('dialogue.tanaka_barnards.greeting.line.neutralHigh');
      }
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_MID) {
        return t('dialogue.tanaka_barnards.greeting.line.neutralMid');
      }
      return t('dialogue.tanaka_barnards.greeting.line.stranger');
    },

    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.greeting.readyPavonis',
        next: 'pavonis_ready',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 5 &&
          context.canStartQuestStage('tanaka', 5),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.finalPreparations',
        next: 'mission_5_offer',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 4 &&
          context.canAdvanceQuest('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.vasquezUnderstood',
        next: 'mission_4_complete',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 4 &&
          context.checkQuestObjectives('tanaka') &&
          !context.hasClaimedStageRewards('tanaka'),
        // Claimed here, so the payout is in hand when the payout text shows
        action: (context) => context.claimStageRewards('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.personalRequest',
        next: 'mission_4_offer',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 3 &&
          context.canAdvanceQuest('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.impressiveWork',
        next: 'mission_3_complete',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 3 &&
          context.checkQuestObjectives('tanaka') &&
          !context.hasClaimedStageRewards('tanaka'),
        // Claimed here, so the payout is in hand when the payout text shows
        action: (context) => context.claimStageRewards('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.readyPrototype',
        next: 'mission_3_offer',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 2 &&
          context.canAdvanceQuest('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.worthTheTrip',
        next: 'mission_2_complete',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 2 &&
          context.checkQuestObjectives('tanaka') &&
          !context.hasClaimedStageRewards('tanaka'),
        // Claimed here, so the payout is in hand when the payout text shows
        action: (context) => context.claimStageRewards('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.whatDoYouNeed',
        next: 'mission_2_offer',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 1 &&
          context.canAdvanceQuest('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.dataWorkedOut',
        next: 'mission_1_complete',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 1 &&
          context.checkQuestObjectives('tanaka') &&
          !context.hasClaimedStageRewards('tanaka'),
        // Claimed here, so the payout is in hand when the payout text shows
        action: (context) => context.claimStageRewards('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.fieldTest',
        next: 'mission_1_offer',
        condition: (_rep, context) =>
          context &&
          context.getQuestStage('tanaka') === 0 &&
          context.canAdvanceQuest('tanaka'),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.bringSupplies',
        next: 'research_supply',
        condition: (_rep, context) =>
          context &&
          typeof context.canContributeSupply === 'function' &&
          context.canContributeSupply(),
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.askWork',
        next: 'about_work',
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.askYourself',
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.TRUSTED_MIN,
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.tanaka_barnards.greeting.goodbye',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.tanaka_barnards.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  about_work: {
    textKey: 'dialogue.tanaka_barnards.about_work',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.about_work.howFar',
        next: 'range_extender',
        repGain: 1,
      },
      {
        textKey: 'dialogue.tanaka_barnards.about_work.ambitious',
        next: 'greeting',
      },
    ],
  },

  range_extender: {
    textKey: 'dialogue.tanaka_barnards.range_extender',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.range_extender.whyPavonis',
        next: 'why_pavonis',
        repGain: 2,
      },
      {
        textKey: 'dialogue.tanaka_barnards.range_extender.oneWay',
        next: 'one_way',
      },
      {
        textKey: 'dialogue.tanaka_barnards.range_extender.leave',
        next: null,
      },
    ],
  },

  why_pavonis: {
    textKey: 'dialogue.tanaka_barnards.why_pavonis',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.why_pavonis.hopeYouFind',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.tanaka_barnards.why_pavonis.mightNot',
        next: 'might_not',
        repGain: -1,
      },
    ],
  },

  might_not: {
    textKey: 'dialogue.tanaka_barnards.might_not',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.might_not.apologise',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.tanaka_barnards.might_not.fairEnough',
        next: null,
      },
    ],
  },

  one_way: {
    textKey: 'dialogue.tanaka_barnards.one_way',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.one_way.wouldYouJump',
        next: 'why_pavonis',
        repGain: 1,
      },
      {
        textKey: 'dialogue.tanaka_barnards.one_way.goodLuck',
        next: null,
      },
    ],
  },

  backstory: {
    textKey: 'dialogue.tanaka_barnards.backstory',
    flags: ['tanaka_backstory'],
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.backstory.proud',
        next: 'proud',
        repGain: 3,
      },
      {
        textKey: 'dialogue.tanaka_barnards.backstory.askSister',
        next: 'sister',
        repGain: 2,
      },
      {
        textKey: 'dialogue.tanaka_barnards.backstory.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  proud: {
    textKey: 'dialogue.tanaka_barnards.proud',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.proud.peopleMatter',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.tanaka_barnards.proud.understand',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  sister: {
    textKey: 'dialogue.tanaka_barnards.sister',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.sister.reachPavonis',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.tanaka_barnards.sister.sympathy',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  mission_1_offer: {
    textKey: 'dialogue.tanaka_barnards.mission_1_offer',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_1_offer.accept',
        next: 'mission_1_accepted',
        repGain: 5,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_1_offer.later',
        next: 'greeting',
      },
    ],
  },

  mission_1_accepted: {
    textKey: 'dialogue.tanaka_barnards.mission_1_accepted',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_1_accepted.done',
        next: null,
      },
    ],
  },

  mission_1_complete: {
    textKey: 'dialogue.tanaka_barnards.mission_1_complete',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_1_complete.whatsNext',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_1_complete.pleasure',
        next: null,
        repGain: 1,
      },
    ],
  },

  mission_2_offer: {
    textKey: 'dialogue.tanaka_barnards.mission_2_offer',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_2_offer.keepEyesOpen',
        next: 'mission_2_accepted',
        repGain: 5,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_2_offer.lotOfSearching',
        next: 'greeting',
      },
    ],
  },

  mission_2_accepted: {
    textKey: 'dialogue.tanaka_barnards.mission_2_accepted',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_2_accepted.findThem',
        next: null,
      },
    ],
  },

  mission_2_complete: {
    textKey: 'dialogue.tanaka_barnards.mission_2_complete',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_2_complete.whatComesNext',
        next: 'greeting',
        repGain: 3,
      },
    ],
  },

  mission_3_offer: {
    textKey: 'dialogue.tanaka_barnards.mission_3_offer',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_3_offer.install',
        next: 'mission_3_accepted',
        repGain: 5,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_3_offer.repairFirst',
        next: 'greeting',
      },
    ],
  },

  mission_3_accepted: {
    textKey: 'dialogue.tanaka_barnards.mission_3_accepted',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_3_accepted.thankYou',
        next: null,
        repGain: 2,
      },
    ],
  },

  mission_3_complete: {
    textKey: 'dialogue.tanaka_barnards.mission_3_complete',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_3_complete.nameIt',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_3_complete.hearYouOut',
        next: 'greeting',
      },
    ],
  },

  mission_4_offer: {
    textKey: 'dialogue.tanaka_barnards.mission_4_offer',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_offer.deliverPersonally',
        next: 'mission_4_accepted',
        repGain: 5,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_offer.takeCare',
        next: 'mission_4_accepted',
        repGain: 3,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_offer.moreYumi',
        next: 'mission_4_yumi_backstory',
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_offer.notHeadingThere',
        next: 'greeting',
      },
    ],
  },

  mission_4_yumi_backstory: {
    textKey: 'dialogue.tanaka_barnards.mission_4_yumi_backstory',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_yumi_backstory.getItThere',
        next: 'mission_4_accepted',
        repGain: 5,
        action: (context) => {
          return context.advanceQuest('tanaka');
        },
      },
      {
        textKey:
          'dialogue.tanaka_barnards.mission_4_yumi_backstory.thinkAboutIt',
        next: 'greeting',
      },
    ],
  },

  mission_4_accepted: {
    textKey: 'dialogue.tanaka_barnards.mission_4_accepted',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_accepted.makeSure',
        next: null,
      },
    ],
  },

  mission_4_complete: {
    textKey: 'dialogue.tanaka_barnards.mission_4_complete',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_complete.wantToHear',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_4_complete.gladICouldHelp',
        next: null,
        repGain: 1,
      },
    ],
  },

  mission_5_offer: {
    text: () =>
      t('dialogue.tanaka_barnards.mission_5_offer', {
        credits: ENDGAME_CONFIG.VICTORY_CREDITS,
      }),
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_5_offer.ready',
        next: 'mission_5_accepted',
        repGain: 5,
        condition: (_rep, context) =>
          context && context.canAdvanceQuest('tanaka'),
        // The next node says the Range Extender is installed, so it is
        action: (context) => {
          const advanced = context.advanceQuest('tanaka');
          if (!advanced.success) return advanced;
          return context.claimStageRewards('tanaka');
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.mission_5_offer.moreTime',
        next: 'greeting',
      },
    ],
  },

  mission_5_accepted: {
    textKey: 'dialogue.tanaka_barnards.mission_5_accepted',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.mission_5_accepted.together',
        next: null,
        repGain: 5,
      },
    ],
  },

  research_supply: {
    text: (rep, context) => {
      /** @type {import('@i18n/index.js').MessageKey[]} */
      let lines;
      if (rep >= REPUTATION_BOUNDS.NEUTRAL_HIGH) {
        lines = [
          'dialogue.tanaka_barnards.research_supply.line.high1',
          'dialogue.tanaka_barnards.research_supply.line.high2',
        ];
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MID) {
        lines = [
          'dialogue.tanaka_barnards.research_supply.line.mid1',
          'dialogue.tanaka_barnards.research_supply.line.mid2',
        ];
      } else {
        lines = [
          'dialogue.tanaka_barnards.research_supply.line.low1',
          'dialogue.tanaka_barnards.research_supply.line.low2',
        ];
      }
      const rng = new SeededRandom(
        withGameSeed(
          context.gameSeed,
          `tanaka-research-supply-${context.daysElapsed}`
        )
      );
      return t(rng.pickRandom(lines));
    },
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.research_supply.gladToHelp',
        next: 'greeting',
        action: (context) => {
          return context.contributeSupply();
        },
      },
    ],
  },

  pavonis_ready: {
    textKey: 'dialogue.tanaka_barnards.pavonis_ready',
    choices: [
      {
        textKey: 'dialogue.tanaka_barnards.pavonis_ready.letsFly',
        next: null,
        action: (context) => {
          context.startPavonisRun();
          return { success: true };
        },
      },
      {
        textKey: 'dialogue.tanaka_barnards.pavonis_ready.notYet',
        next: null,
      },
    ],
  },
};
