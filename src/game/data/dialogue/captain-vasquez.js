/**
 * @fileoverview Captain Vasquez Dialogue Tree
 *
 * Retired Trader at Epsilon Eridani - mentor figure for new traders.
 *
 * @module dialogue/captain-vasquez
 */

import { DANGER_CONFIG } from '@game/constants/danger.js';
import { TANAKA_SUPPLY_CONFIG } from '@game/constants/missions.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { formatCredits, pluralizeDays } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { safeSystemNames } from './danger-facts.js';
import {
  getKarmaFirstImpression,
  hasBadKarma,
  hasGoodKarma,
  isFriendToCivilians,
} from './faction-karma-conditions.js';
import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.vasquez_epsilon.request_storage',
  requestFlag: 'vasquez_storage_discussed',
  storeConfirmKey: 'dialogue.vasquez_epsilon.request_storage.confirm',
  storeDeclineKey: 'dialogue.vasquez_epsilon.request_storage.decline',
  retrieveTextKey: 'dialogue.vasquez_epsilon.retrieve_cargo',
  retrieveFlag: 'vasquez_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.vasquez_epsilon.retrieve_cargo.decline',
});

/**
 * Captain Vasquez Dialogue Tree - Retired Trader at Epsilon Eridani
 *
 * Character Profile:
 * - Role: Retired Trader at Epsilon Eridani
 * - Personality: Mentor figure for new traders, warm and experienced
 * - Speech Style: Warm vocabulary, simple terms, shares trading stories
 * - Benefits: Valuable trading tips and hints about endgame content (Pavonis route)
 *
 * Dialogue Flow:
 * - greeting → trading_talk → (route_advice | fuel_costs) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → backstory (FRIENDLY_MIN tier) → pavonis_hints → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const CAPTAIN_VASQUEZ_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      // Validate required parameters
      if (typeof rep !== 'number') {
        throw new Error(
          'Captain Vasquez dialogue: reputation must be a number'
        );
      }

      let baseText;
      // Carrying Yuki's letter means they have already met, as does an
      // earlier conversation that changed Vasquez's opinion
      const deliveredLetter = Boolean(
        context?.getQuestState?.('tanaka')?.data?.messageDelivered
      );
      const metBefore = deliveredLetter || Boolean(context?.metBefore);
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.vasquez_epsilon.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.vasquez_epsilon.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.vasquez_epsilon.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.vasquez_epsilon.greeting.warm');
      } else if (deliveredLetter) {
        baseText = t('dialogue.vasquez_epsilon.greeting.letterDelivered');
      } else if (metBefore) {
        baseText = t('dialogue.vasquez_epsilon.greeting.metBefore');
      } else {
        // Neutral (starts at rep 5, so likely Neutral)
        baseText = t('dialogue.vasquez_epsilon.greeting.firstMeeting');
      }

      // Add karma-based commentary for established relationships
      if (context && rep >= REPUTATION_BOUNDS.WARM_MIN) {
        if (hasGoodKarma(context)) {
          baseText = `${baseText} ${t('dialogue.vasquez_epsilon.greeting.goodKarma')}`;
        } else if (hasBadKarma(context)) {
          baseText = `${baseText} ${t('dialogue.vasquez_epsilon.greeting.badKarma')}`;
        }
      }

      // Add karma-based first impression for new encounters
      if (context && rep < REPUTATION_BOUNDS.WARM_MIN && !metBefore) {
        const karmaModifier = getKarmaFirstImpression(context.karma, 'lawful');
        baseText += karmaModifier;
      }

      // Add civilian faction appreciation
      if (
        context &&
        isFriendToCivilians(context) &&
        rep >= REPUTATION_BOUNDS.WARM_MIN
      ) {
        baseText = `${baseText} ${t('dialogue.vasquez_epsilon.greeting.civilianFriend')}`;
      }
      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const params = {
            amount: formatCredits(loan.amount),
            days: pluralizeDays(loan.daysRemaining),
          };
          const reminder = loan.dueToday
            ? t('dialogue.vasquez_epsilon.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.vasquez_epsilon.greeting.loanDueSoon', params)
              : t('dialogue.vasquez_epsilon.greeting.loanOwed', params);
          baseText = [baseText, reminder].join('\n\n');
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.tradingTalk',
        next: 'trading_talk',
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.backstory',
        next: 'backstory',
        condition: (rep) => rep >= REPUTATION_BOUNDS.FRIENDLY_MIN,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.askLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.repayLoan',
        next: 'repay_loan',
        condition: (_rep, context) => {
          // Check if NPC has an outstanding loan
          const npcState = context.npcState;
          return Boolean(npcState.loanAmount && npcState.loanAmount > 0);
        },
      },
      STORAGE.retrieveGreetingChoice,
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.yukiMessage',
        next: 'tanaka_message',
        condition: (_rep, context) =>
          context?.getQuestStage?.('tanaka') === 4 &&
          !context?.getQuestState?.('tanaka')?.data?.messageDelivered,
        action: (context) => {
          context.updateQuestData('tanaka', 'messageDelivered', 1);
          return {
            success: true,
            message: t('dialogue.vasquez_epsilon.tanaka_message.delivered'),
          };
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.debtCleared',
        next: 'debt_cleared_tanaka_hint',
        condition: (_rep, context) => {
          if (!context || context.narrativeFlags?.tanaka_met) return false;
          return (
            context?.debt === 0 && context?.getQuestStage?.('tanaka') === 0
          );
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.stillGreen',
        next: 'explore_more',
        condition: (_rep, context) => {
          if (!context || context.narrativeFlags?.tanaka_met) return false;
          return (
            context.systemsVisited <
            ENDGAME_CONFIG.TANAKA_UNLOCK_SYSTEMS_VISITED
          );
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.askBarnards',
        next: 'barnards_engineer',
        condition: (_rep, context) => {
          if (!context || context.narrativeFlags?.tanaka_met) return false;
          return (
            context.systemsVisited >=
            ENDGAME_CONFIG.TANAKA_UNLOCK_SYSTEMS_VISITED
          );
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.metEngineer',
        next: 'tanaka_advice',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          return context.getQuestStage('tanaka') === 0;
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.tanakaTrust',
        next: 'tanaka_patience',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          const stage = context.getQuestStage('tanaka');
          if (stage < 1 || stage >= 4) return false;
          const nextStage = stage + 1;
          return !context.canStartQuestStage('tanaka', nextStage);
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.tanakaReady',
        next: 'pavonis_prep',
        condition: (_rep, context) => {
          if (!context || !context.narrativeFlags?.tanaka_met) return false;
          const stage = context.getQuestStage('tanaka');
          if (stage !== 4) return false;
          if (!context.hasClaimedStageRewards?.('tanaka')) return false;
          return !context.canStartQuestStage('tanaka', 5);
        },
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.leave',
        next: null,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.goodKarmaTalk',
        next: 'good_karma_discussion',
        condition: (rep, context) => {
          // Available if player has good karma and warm+ reputation
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            hasGoodKarma(context)
          );
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.greeting.badKarmaTalk',
        next: 'bad_karma_discussion',
        condition: (rep, context) => {
          // Available if player has bad karma and warm+ reputation
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN && context && hasBadKarma(context)
          );
        },
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.vasquez_epsilon.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  trading_talk: {
    textKey: 'dialogue.vasquez_epsilon.trading_talk',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.trading_talk.routes',
        next: 'route_advice',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.trading_talk.fuel',
        next: 'fuel_costs',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.trading_talk.thanks',
        next: 'greeting',
      },
    ],
  },

  route_advice: {
    textKey: 'dialogue.vasquez_epsilon.route_advice',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.route_advice.avoid',
        next: 'routes_to_avoid',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.route_advice.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  fuel_costs: {
    textKey: 'dialogue.vasquez_epsilon.fuel_costs',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.fuel_costs.profitable',
        next: 'profitable_routes',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.fuel_costs.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.vasquez_epsilon.ask_tip',
    flags: ['vasquez_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.ask_tip.helpful',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  backstory: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return t('dialogue.vasquez_epsilon.backstory.trusted');
      } else {
        return t('dialogue.vasquez_epsilon.backstory.other');
      }
    },
    flags: ['vasquez_backstory_shared'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.backstory.pavonis',
        next: 'pavonis_hints',
        condition: (rep) => rep >= REPUTATION_BOUNDS.TRUSTED_MIN,
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.backstory.retire',
        next: 'retirement_story',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.backstory.career',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  pavonis_hints: {
    textKey: 'dialogue.vasquez_epsilon.pavonis_hints',
    flags: ['vasquez_pavonis_discussed'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_hints.whereExtender',
        next: 'range_extender_hint',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_hints.dangerous',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  range_extender_hint: {
    textKey: 'dialogue.vasquez_epsilon.range_extender_hint',
    flags: ['vasquez_range_extender_hint'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.range_extender_hint.appreciate',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.range_extender_hint.keepInMind',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  retirement_story: {
    textKey: 'dialogue.vasquez_epsilon.retirement_story',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.retirement_story.mistakes',
        next: 'mistakes_to_avoid',
        repGain: 3,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.retirement_story.generous',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  routes_to_avoid: {
    text: () =>
      t('dialogue.vasquez_epsilon.routes_to_avoid', {
        safeSystems: safeSystemNames(),
        distance: DANGER_CONFIG.ZONES.dangerous.distanceThreshold,
      }),
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.routes_to_avoid.closeToHome',
        next: 'greeting',
      },
    ],
  },

  profitable_routes: {
    textKey: 'dialogue.vasquez_epsilon.profitable_routes',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.profitable_routes.runNumbers',
        next: 'greeting',
      },
    ],
  },

  mistakes_to_avoid: {
    text: () =>
      t('dialogue.vasquez_epsilon.mistakes_to_avoid', {
        distance: DANGER_CONFIG.ZONES.dangerous.distanceThreshold,
      }),
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.mistakes_to_avoid.gotIt',
        next: 'greeting',
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.vasquez_epsilon.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['vasquez_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.request_loan.think',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.vasquez_epsilon.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['vasquez_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.vasquez_epsilon.repay_loan.moreTime',
        next: 'greeting',
      },
    ],
  },

  good_karma_discussion: {
    textKey: 'dialogue.vasquez_epsilon.good_karma_discussion',
    flags: ['vasquez_good_karma_discussion'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.good_karma_discussion.together',
        next: 'greeting',
        repGain: 3,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.good_karma_discussion.feelsRight',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  bad_karma_discussion: {
    textKey: 'dialogue.vasquez_epsilon.bad_karma_discussion',
    flags: ['vasquez_bad_karma_discussion'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.bad_karma_discussion.survive',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.bad_karma_discussion.doBetter',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.bad_karma_discussion.noGoodChoices',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  tanaka_message: {
    textKey: 'dialogue.vasquez_epsilon.tanaka_message',
    choices: [
      { textKey: 'dialogue.vasquez_epsilon.tanaka_message.nod', next: null },
    ],
  },

  explore_more: {
    textKey: 'dialogue.vasquez_epsilon.explore_more',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.explore_more.recommend',
        next: 'route_advice',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.explore_more.getOut',
        next: 'greeting',
      },
    ],
  },

  barnards_engineer: {
    textKey: 'dialogue.vasquez_epsilon.barnards_engineer',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.barnards_engineer.lookUp',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.barnards_engineer.thanks',
        next: 'greeting',
      },
    ],
  },

  debt_cleared_tanaka_hint: {
    textKey: 'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint',
    flags: ['vasquez_tanaka_hint_given'],
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.checkOut',
        next: null,
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.why',
        next: 'tanaka_recommendation',
      },
      {
        textKey: 'dialogue.vasquez_epsilon.debt_cleared_tanaka_hint.think',
        next: null,
      },
    ],
  },

  tanaka_recommendation: {
    textKey: 'dialogue.vasquez_epsilon.tanaka_recommendation',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_recommendation.confidence',
        next: null,
        repGain: 2,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_recommendation.headThere',
        next: null,
        repGain: 1,
      },
    ],
  },

  tanaka_advice: {
    text: () =>
      t('dialogue.vasquez_epsilon.tanaka_advice', {
        quantity: TANAKA_SUPPLY_CONFIG.QUANTITY,
      }),
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_advice.helpful',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_advice.keepBringing',
        next: 'greeting',
      },
    ],
  },

  tanaka_patience: {
    textKey: 'dialogue.vasquez_epsilon.tanaka_patience',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_patience.hearYou',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.tanaka_patience.keepAt',
        next: 'greeting',
      },
    ],
  },

  pavonis_prep: {
    textKey: 'dialogue.vasquez_epsilon.pavonis_prep',
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_prep.squaredAway',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_prep.howMany',
        next: 'pavonis_prep_credits',
      },
    ],
  },

  pavonis_prep_credits: {
    text: () =>
      t('dialogue.vasquez_epsilon.pavonis_prep_credits', {
        credits: ENDGAME_CONFIG.VICTORY_CREDITS,
      }),
    choices: [
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_prep_credits.getTrading',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.vasquez_epsilon.pavonis_prep_credits.gotIt',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
