/**
 * @fileoverview "Lucky" Liu's dialogue tree. A professional gambler at Wolf
 * 359 who loves long odds and respects bold moves: casual and slangy, with
 * gambling metaphors.
 */

import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { pluralizeDays } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.liu_wolf359.request_storage',
  requestFlag: 'liu_storage_discussed',
  storeConfirmKey: 'dialogue.liu_wolf359.request_storage.confirm',
  storeDeclineKey: 'dialogue.liu_wolf359.request_storage.decline',
  retrieveTextKey: 'dialogue.liu_wolf359.retrieve_cargo',
  retrieveFlag: 'liu_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.liu_wolf359.retrieve_cargo.decline',
});

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const LUCKY_LIU_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      let baseText;
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.liu_wolf359.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.liu_wolf359.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.liu_wolf359.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.liu_wolf359.greeting.warm');
      } else {
        baseText = t('dialogue.liu_wolf359.greeting.neutral');
      }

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
            ? t('dialogue.liu_wolf359.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.liu_wolf359.greeting.loanDueSoon', params)
              : t('dialogue.liu_wolf359.greeting.loanActive', params);
          baseText = [baseText, reminder].join('\n\n');
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.greeting.gamblingTalk',
        next: 'gambling_talk',
      },
      {
        textKey: 'dialogue.liu_wolf359.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.liu_wolf359.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.liu_wolf359.greeting.repayLoan',
        next: 'repay_loan',
        condition: (_rep, context) => {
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
        textKey: 'dialogue.liu_wolf359.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.liu_wolf359.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  gambling_talk: {
    textKey: 'dialogue.liu_wolf359.gambling_talk',
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.gambling_talk.philosophy',
        next: 'risk_philosophy',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.gambling_talk.calculateOdds',
        next: 'odds_discussion',
        repGain: 1,
      },
      {
        textKey: 'dialogue.liu_wolf359.gambling_talk.preferSafe',
        next: 'safe_investments',
        repGain: -1,
      },
      {
        textKey: 'dialogue.liu_wolf359.gambling_talk.interesting',
        next: 'greeting',
      },
    ],
  },

  risk_philosophy: {
    textKey: 'dialogue.liu_wolf359.risk_philosophy',
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.risk_philosophy.rightMoment',
        next: 'right_moment',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.risk_philosophy.courage',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.risk_philosophy.goBroke',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  right_moment: {
    textKey: 'dialogue.liu_wolf359.right_moment',
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.right_moment.earlyOrOut',
        next: 'greeting',
      },
    ],
  },

  odds_discussion: {
    textKey: 'dialogue.liu_wolf359.odds_discussion',
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.odds_discussion.information',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.odds_discussion.psychology',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.odds_discussion.numbers',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  safe_investments: {
    textKey: 'dialogue.liu_wolf359.safe_investments',
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.safe_investments.moreChances',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.safe_investments.bothApproaches',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.liu_wolf359.safe_investments.steadyReturns',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.liu_wolf359.ask_tip',
    flags: ['liu_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.ask_tip.worthCredits',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.liu_wolf359.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.liu_wolf359.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['liu_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.liu_wolf359.request_loan.thinkOdds',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.liu_wolf359.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['liu_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.liu_wolf359.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.liu_wolf359.repay_loan.later',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
