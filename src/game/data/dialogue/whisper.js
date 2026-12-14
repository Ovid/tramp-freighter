/**
 * @fileoverview Whisper Dialogue Tree
 *
 * Information Broker at Sirius - A mysterious information broker who deals in secrets
 * and intelligence. Uses formal speech with educated vocabulary and cryptic measured tones.
 * Provides intel discounts and trading tips based on relationship tier.
 *
 * @module dialogue/whisper
 */

import {
  DANGER_CONFIG,
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { formatCredits, pluralizeDays } from '@game/utils/string-utils.js';

import { SAFE_SYSTEM_NAMES } from './danger-facts.js';
import {
  getKarmaFirstImpression,
  hasMixedReputation,
  isKnownToOutlaws,
  isTrustedByAuthorities,
  isWantedByAuthorities,
} from './faction-karma-conditions.js';
import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestText: `Cargo storage... I maintain secure facilities for valued clients. Up to ${NPC_BENEFITS_CONFIG.CARGO_STORAGE_LIMIT} units, held safely until you return. Consider it a service between associates.`,
  requestFlag: 'whisper_storage_discussed',
  storeConfirmText: 'That would be very helpful.',
  storeDeclineText: 'Good to know that option exists.',
  retrieveText:
    'Cargo retrieval... Yes, I have your items secured. Let me transfer them back to your ship. Note that if your cargo hold is full, some items may need to remain in storage.',
  retrieveFlag: 'whisper_cargo_retrieved',
  retrieveDeclineText: 'Let me make some space first.',
});

/**
 * Whisper Dialogue Tree - Information Broker at Sirius
 *
 * Character Profile:
 * - Role: Information Broker at Sirius
 * - Personality: Mysterious, deals in secrets and intelligence
 * - Speech Style: Formal vocabulary, educated terms, cryptic measured tones
 * - Benefits: Intel discounts and trading tips based on relationship tier
 *
 * Dialogue Flow:
 * - greeting → intel_business → (intel_details | intel_prices) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const WHISPER_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      // Validate required parameters
      if (typeof rep !== 'number') {
        throw new Error('Whisper dialogue: reputation must be a number');
      }

      let baseText;
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = "I've been expecting you. We need to talk.";
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = 'Good to see you. I have something interesting.';
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = 'Ah, a familiar face. Looking for intel?';
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        baseText = 'Welcome. I deal in information. What do you need?';
      } else {
        // Cold or Hostile
        baseText = 'Information costs credits.';
      }

      // Add karma-based first impression for new encounters; any earlier
      // talk that changed Whisper's opinion counts an interaction
      if (
        context &&
        rep < REPUTATION_BOUNDS.WARM_MIN &&
        !context.npcState?.interactions
      ) {
        const karmaModifier = getKarmaFirstImpression(context.karma, 'neutral');
        baseText += karmaModifier;
      }

      // Add faction-specific commentary based on player's reputation
      if (context) {
        if (
          isWantedByAuthorities(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText += ' I hear the authorities have taken an interest in you.';
        } else if (
          isKnownToOutlaws(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText +=
            " Word is you've made some interesting connections in the underworld.";
        } else if (
          isTrustedByAuthorities(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText += ' Your clean record opens certain doors, you know.';
        }
      }

      // Add loan status if there's an outstanding loan (when context is available)
      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const { amount, daysRemaining } = loan;
          if (loan.dueToday) {
            baseText += `\n\n*Your loan of ${formatCredits(amount)} is due today. Repayment is expected.*`;
          } else if (loan.dueSoon) {
            baseText += `\n\n*Reminder: Your loan of ${formatCredits(amount)} is due in ${pluralizeDays(daysRemaining)}.*`;
          } else {
            baseText += `\n\n*Outstanding loan: ${formatCredits(amount)}, ${pluralizeDays(daysRemaining)} remaining.*`;
          }
        }
      }

      return baseText;
    },
    choices: [
      {
        text: 'Tell me about your information services.',
        next: 'intel_business',
      },
      {
        text: 'Any trading tips for me?',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        text: 'I need an emergency loan.',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        text: 'I want to repay my loan.',
        next: 'repay_loan',
        condition: (_rep, context) => {
          // Check if NPC has an outstanding loan
          const npcState = context.npcState;
          return Boolean(npcState.loanAmount && npcState.loanAmount > 0);
        },
      },
      STORAGE.retrieveGreetingChoice,
      {
        text: 'I need information about authority patrol patterns.',
        next: 'authority_intel',
        condition: (rep, context) => {
          // Available if player is wanted by authorities and has warm+ reputation
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            isWantedByAuthorities(context)
          );
        },
      },
      {
        text: 'Any intel on outlaw activities?',
        next: 'outlaw_intel',
        condition: (rep, context) => {
          // Available if player is trusted by authorities and has friendly+ reputation
          return (
            rep >= REPUTATION_BOUNDS.FRIENDLY_MIN &&
            context &&
            isTrustedByAuthorities(context)
          );
        },
      },
      {
        text: 'I hear you deal with all kinds of people.',
        next: 'mixed_reputation_comment',
        condition: (rep, context) => {
          // Available if player has mixed reputation (high with one faction, low with opposing)
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            (hasMixedReputation('authorities', 'outlaws', context) ||
              hasMixedReputation('outlaws', 'authorities', context))
          );
        },
      },
      {
        text: 'Nothing right now. Until next time.',
        next: null,
      },
    ],
  },

  intel_business: {
    text: 'Information is the most valuable commodity in the sector. Market conditions, shipping schedules, customs patterns... I know what moves where, and when. Knowledge properly applied becomes profit.',
    choices: [
      {
        text: 'What kind of information do you have?',
        next: 'intel_details',
        repGain: 1,
      },
      {
        text: 'How much do your services cost?',
        next: 'intel_prices',
      },
      {
        text: 'Interesting. I may be back.',
        next: 'greeting',
      },
    ],
  },

  intel_details: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return 'For trusted clients, I provide advance warnings. Customs sweeps, inspection schedules, enforcement patterns. Information that keeps cargo manifests... flexible.';
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        return 'Market intelligence, shipping manifests, price trends. I also hear rumors - some more reliable than others. For established clients, I share the better sources.';
      } else {
        return 'Basic market data, shipping schedules, general sector news. Standard intelligence package. Build a relationship with me, and access to... deeper information becomes available.';
      }
    },
    choices: [
      {
        text: 'That could be very useful.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'I prefer to gather my own information.',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  intel_prices: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        return 'For family... information flows freely. Consider it an investment in our mutual success.';
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return 'Trusted clients receive preferential rates. Fifteen percent below standard pricing. Trust is a rare commodity - I reward it accordingly.';
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return 'Regular clients enjoy a modest discount. Ten percent below posted rates. Loyalty has its privileges, even in the information trade.';
      } else {
        return 'Standard rates apply. Credits for information, information for credits. Simple transaction.';
      }
    },
    choices: [
      {
        text: 'Fair enough. I may need your services.',
        next: 'greeting',
        repGain: 1,
      },
      {
        text: "I'll keep that in mind.",
        next: 'greeting',
      },
    ],
  },

  ask_tip: {
    text: 'Knowledge shared is knowledge multiplied. I have something that might interest you...',
    flags: ['whisper_tip_requested'],
    choices: [
      {
        text: 'I appreciate the information.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Useful. Thank you.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: `An emergency loan... ${NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT.toLocaleString()} credits is a significant sum. But trust, once established, must be honored. I can arrange this, with the understanding that repayment is expected within ${NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE} days.`,
    flags: ['whisper_loan_discussed'],
    choices: [
      {
        text: 'I accept those terms.',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        text: 'Let me think about it.',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: `Loan repayment... Yes, I see the record. ${NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT.toLocaleString()} credits, as agreed. Your prompt attention to obligations is noted and appreciated.`,
    flags: ['whisper_loan_repaid'],
    choices: [
      {
        text: 'Here are the credits.',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        text: 'I need more time to gather the credits.',
        next: 'greeting',
      },
    ],
  },

  authority_intel: {
    text: 'Patrol patterns... Sensitive information. But for someone in your position, it could be vital. The authorities follow predictable routes - they have to, for efficiency. I can share what I know, but this information comes at a premium.',
    flags: ['whisper_authority_intel'],
    choices: [
      {
        text: 'I need all the help I can get.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Maybe I should lay low instead.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  outlaw_intel: {
    text: 'Outlaw activities... Your clean record makes this request interesting. The authorities would pay well for such information. I can provide details on known smuggling routes and pirate havens, but consider carefully - knowledge like this changes how others see you.',
    flags: ['whisper_outlaw_intel'],
    choices: [
      {
        text: 'I need to know what threats are out there.',
        next: 'threats_out_there',
        repGain: 2,
      },
      {
        text: 'Perhaps ignorance is safer.',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  threats_out_there: {
    text: `Then listen carefully. Pirates choose their prey; they do not stumble on it. ${SAFE_SYSTEM_NAMES} are the safest lanes, though not even they are certain. Within ${DANGER_CONFIG.ZONES.dangerous.distanceThreshold} light-years of Sol, the lanes are contested, and pirates hunt them often. Beyond that, they belong to the pirates.`,
    choices: [
      {
        text: 'What else draws them?',
        next: 'what_draws_them',
      },
    ],
  },

  what_draws_them: {
    text: `They read manifests: a hold worth ${formatCredits(DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD)} draws their eye, and one worth ${formatCredits(DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD)} holds it. An engine below ${DANGER_CONFIG.ENGINE_CONDITION_MODIFIER.POOR_CONDITION_THRESHOLD}% tells them you cannot run. And a discreet delivery in your hold... they always seem to know. A good sensor array helps; you see them before they see you. Run with outlaws and the lanes turn friendlier; earn the authorities' trust and their patrols stay close.`,
    choices: [
      {
        text: 'Then I know what to watch for.',
        next: 'greeting',
      },
    ],
  },

  mixed_reputation_comment: {
    text: 'Indeed. Information flows from all corners of the sector. Your... complex reputation opens doors that remain closed to others. Some see you as a friend, others as an enemy. In my business, that makes you very interesting.',
    flags: ['whisper_mixed_reputation'],
    choices: [
      {
        text: 'I try to keep all my options open.',
        next: 'greeting',
        repGain: 2,
      },
      {
        text: 'Sometimes you have to pick a side.',
        next: 'greeting',
        repGain: 1,
      },
      {
        text: 'Reputation is just another tool.',
        next: 'greeting',
        repGain: 3,
      },
    ],
  },

  ...STORAGE.nodes,
};
