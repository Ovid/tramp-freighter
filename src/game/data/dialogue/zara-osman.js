/**
 * @fileoverview Zara Osman Dialogue Tree
 *
 * A sharp trader with connections across the sector who is competitive but fair.
 * Uses casual speech with slang vocabulary and trading jargon quirks.
 * Provides market-focused tips and trading expertise based on relationship tier.
 *
 * @module dialogue/zara-osman
 */

import {
  ECONOMY_CONFIG,
  INTELLIGENCE_CONFIG,
} from '@game/constants/economy.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { pluralizeDays, toPercent } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.osman_luyten.request_storage',
  requestFlag: 'osman_storage_discussed',
  storeConfirmKey: 'dialogue.osman_luyten.request_storage.confirm',
  storeDeclineKey: 'dialogue.osman_luyten.request_storage.decline',
  retrieveTextKey: 'dialogue.osman_luyten.retrieve_cargo',
  retrieveFlag: 'osman_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.osman_luyten.retrieve_cargo.decline',
});

/**
 * Zara Osman Dialogue Tree - Trader at Luyten's Star
 *
 * A sharp trader with connections across the sector who is competitive but fair.
 * Uses casual speech with slang vocabulary and trading jargon quirks.
 * Provides market-focused tips and trading expertise based on relationship tier.
 *
 * Personality: Moderate trust (0.5), moderate-high greed (0.6), moderate loyalty (0.6), moderate morality (0.5)
 * Speech: Casual greeting style, slang vocabulary, trading jargon quirk
 *
 * Dialogue Flow:
 * - greeting → trading_business → (market_knowledge | competition_talk) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const ZARA_OSMAN_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      let baseText;
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.osman_luyten.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.osman_luyten.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.osman_luyten.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.osman_luyten.greeting.warm');
      } else {
        // Neutral, Cold, or Hostile
        baseText = t('dialogue.osman_luyten.greeting.neutral');
      }

      // Add loan status if there's an outstanding loan (only if context provided)
      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const { amount, daysRemaining } = loan;
          const params = {
            amount,
            days: pluralizeDays(daysRemaining),
          };
          const reminder = loan.dueToday
            ? t('dialogue.osman_luyten.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.osman_luyten.greeting.loanDueSoon', params)
              : t('dialogue.osman_luyten.greeting.loanActive', params);
          baseText = [baseText, reminder].join('\n\n');
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.osman_luyten.greeting.tradingBusiness',
        next: 'trading_business',
      },
      {
        textKey: 'dialogue.osman_luyten.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.osman_luyten.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.osman_luyten.greeting.repayLoan',
        next: 'repay_loan',
        condition: (_rep, context) => {
          // Check if NPC has an outstanding loan
          const npcState = context.npcState;
          return Boolean(npcState.loanAmount && npcState.loanAmount > 0);
        },
      },
      STORAGE.retrieveGreetingChoice,
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.osman_luyten.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.osman_luyten.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  trading_business: {
    textKey: 'dialogue.osman_luyten.trading_business',
    choices: [
      {
        textKey: 'dialogue.osman_luyten.trading_business.readPatterns',
        next: 'market_knowledge',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.trading_business.competition',
        next: 'competition_talk',
        repGain: 1,
      },
      {
        textKey: 'dialogue.osman_luyten.trading_business.unpredictable',
        next: 'market_unpredictable',
        repGain: 1,
      },
      {
        textKey: 'dialogue.osman_luyten.trading_business.interesting',
        next: 'greeting',
      },
    ],
  },

  market_knowledge: {
    textKey: 'dialogue.osman_luyten.market_knowledge',
    choices: [
      {
        textKey: 'dialogue.osman_luyten.market_knowledge.askIntel',
        next: 'market_intel',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.market_knowledge.makesSense',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  competition_talk: {
    textKey: 'dialogue.osman_luyten.competition_talk',
    choices: [
      {
        textKey: 'dialogue.osman_luyten.competition_talk.askCrashes',
        next: 'price_crashes',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.competition_talk.fairCompetition',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.competition_talk.everyoneForThemselves',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  market_intel: {
    text: () =>
      t('dialogue.osman_luyten.market_intel', {
        days: INTELLIGENCE_CONFIG.STALENESS_THRESHOLDS.STALE,
      }),
    choices: [
      {
        textKey: 'dialogue.osman_luyten.market_intel.keepFresh',
        next: 'greeting',
      },
    ],
  },

  price_crashes: {
    text: () =>
      t('dialogue.osman_luyten.price_crashes', {
        percent: toPercent(1 - ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR),
      }),
    choices: [
      {
        textKey: 'dialogue.osman_luyten.price_crashes.waitOrMove',
        next: 'greeting',
      },
    ],
  },

  market_unpredictable: {
    textKey: 'dialogue.osman_luyten.market_unpredictable',
    choices: [
      {
        textKey: 'dialogue.osman_luyten.market_unpredictable.diversify',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.market_unpredictable.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.osman_luyten.ask_tip',
    flags: ['osman_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.osman_luyten.ask_tip.worthCredits',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.osman_luyten.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.osman_luyten.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['osman_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.osman_luyten.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.osman_luyten.request_loan.decline',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.osman_luyten.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['osman_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.osman_luyten.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.osman_luyten.repay_loan.later',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
