/**
 * @fileoverview The dialogue tree of Whisper, information broker at Sirius: a
 * mysterious dealer in secrets. Formal, educated speech in cryptic, measured
 * tones.
 */

import { DANGER_CONFIG } from '@game/constants/danger.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { joinSentences, t } from '@i18n/index.js';

import { safeSystemNames } from './danger-facts.js';
import {
  getKarmaFirstImpression,
  hasMixedReputation,
  isKnownToOutlaws,
  isTrustedByAuthorities,
  isWantedByAuthorities,
} from './faction-karma-conditions.js';
import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.whisper_sirius.request_storage',
  requestFlag: 'whisper_storage_discussed',
  storeConfirmKey: 'dialogue.whisper_sirius.request_storage.confirm',
  storeDeclineKey: 'dialogue.whisper_sirius.request_storage.decline',
  retrieveTextKey: 'dialogue.whisper_sirius.retrieve_cargo',
  retrieveFlag: 'whisper_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.whisper_sirius.retrieve_cargo.decline',
});

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const WHISPER_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      if (typeof rep !== 'number') {
        throw new Error('Whisper dialogue: reputation must be a number');
      }

      let baseText;
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.whisper_sirius.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.whisper_sirius.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.whisper_sirius.greeting.warm');
      } else if (rep >= REPUTATION_BOUNDS.NEUTRAL_MIN) {
        baseText = t('dialogue.whisper_sirius.greeting.neutral');
      } else {
        baseText = t('dialogue.whisper_sirius.greeting.cold');
      }

      if (context && rep < REPUTATION_BOUNDS.WARM_MIN && !context.metBefore) {
        baseText = joinSentences(
          baseText,
          getKarmaFirstImpression(context.karma, 'neutral')
        );
      }

      if (context) {
        if (
          isWantedByAuthorities(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText = joinSentences(
            baseText,
            t('dialogue.whisper_sirius.greeting.wanted')
          );
        } else if (
          isKnownToOutlaws(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText = joinSentences(
            baseText,
            t('dialogue.whisper_sirius.greeting.outlaws')
          );
        } else if (
          isTrustedByAuthorities(context) &&
          rep >= REPUTATION_BOUNDS.WARM_MIN
        ) {
          baseText = joinSentences(
            baseText,
            t('dialogue.whisper_sirius.greeting.clean')
          );
        }
      }

      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const params = {
            credits: formatCredits(loan.amount),
            days: loan.daysRemaining,
          };
          const reminder = loan.dueToday
            ? t('dialogue.whisper_sirius.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.whisper_sirius.greeting.loanDueSoon', params)
              : t('dialogue.whisper_sirius.greeting.loanOutstanding', params);
          baseText += reminder;
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.greeting.intel',
        next: 'intel_business',
      },
      {
        textKey: 'dialogue.whisper_sirius.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.whisper_sirius.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.whisper_sirius.greeting.repayLoan',
        next: 'repay_loan',
        condition: (_rep, context) => {
          const npcState = context.npcState;
          return Boolean(npcState.loanAmount && npcState.loanAmount > 0);
        },
      },
      STORAGE.retrieveGreetingChoice,
      {
        textKey: 'dialogue.whisper_sirius.greeting.patrols',
        next: 'authority_intel',
        condition: (rep, context) => {
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            isWantedByAuthorities(context)
          );
        },
      },
      {
        textKey: 'dialogue.whisper_sirius.greeting.outlawIntel',
        next: 'outlaw_intel',
        condition: (rep, context) => {
          return (
            rep >= REPUTATION_BOUNDS.FRIENDLY_MIN &&
            context &&
            isTrustedByAuthorities(context)
          );
        },
      },
      {
        textKey: 'dialogue.whisper_sirius.greeting.allKinds',
        next: 'mixed_reputation_comment',
        condition: (rep, context) => {
          return (
            rep >= REPUTATION_BOUNDS.WARM_MIN &&
            context &&
            (hasMixedReputation('authorities', 'outlaws', context) ||
              hasMixedReputation('outlaws', 'authorities', context))
          );
        },
      },
      {
        textKey: 'dialogue.region.ask',
        next: 'region_talk',
      },
      {
        textKey: 'dialogue.whisper_sirius.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.whisper_sirius.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  intel_business: {
    textKey: 'dialogue.whisper_sirius.intel_business',
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.intel_business.whatKind',
        next: 'intel_details',
        repGain: 1,
      },
      {
        textKey: 'dialogue.whisper_sirius.intel_business.cost',
        next: 'intel_prices',
      },
      {
        textKey: 'dialogue.whisper_sirius.intel_business.maybeBack',
        next: 'greeting',
      },
    ],
  },

  intel_details: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return t('dialogue.whisper_sirius.intel_details.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        return t('dialogue.whisper_sirius.intel_details.friendly');
      } else {
        return t('dialogue.whisper_sirius.intel_details.basic');
      }
    },
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.intel_details.useful',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.whisper_sirius.intel_details.ownInfo',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  intel_prices: {
    text: (rep) => {
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        return t('dialogue.whisper_sirius.intel_prices.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        return t('dialogue.whisper_sirius.intel_prices.trusted');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        return t('dialogue.whisper_sirius.intel_prices.warm');
      } else {
        return t('dialogue.whisper_sirius.intel_prices.standard');
      }
    },
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.intel_prices.fair',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.whisper_sirius.intel_prices.keepInMind',
        next: 'greeting',
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.whisper_sirius.ask_tip',
    flags: ['whisper_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.ask_tip.appreciate',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.whisper_sirius.ask_tip.useful',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.whisper_sirius.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['whisper_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.whisper_sirius.request_loan.think',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.whisper_sirius.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['whisper_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.whisper_sirius.repay_loan.moreTime',
        next: 'greeting',
      },
    ],
  },

  authority_intel: {
    textKey: 'dialogue.whisper_sirius.authority_intel',
    flags: ['whisper_authority_intel'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.authority_intel.needHelp',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.whisper_sirius.authority_intel.layLow',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  outlaw_intel: {
    textKey: 'dialogue.whisper_sirius.outlaw_intel',
    flags: ['whisper_outlaw_intel'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.outlaw_intel.threats',
        next: 'threats_out_there',
        repGain: 2,
      },
      {
        textKey: 'dialogue.whisper_sirius.outlaw_intel.ignorance',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  threats_out_there: {
    text: () =>
      t('dialogue.whisper_sirius.threats_out_there', {
        systems: safeSystemNames(),
        distance: DANGER_CONFIG.ZONES.dangerous.distanceThreshold,
      }),
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.threats_out_there.whatElse',
        next: 'what_draws_them',
      },
    ],
  },

  what_draws_them: {
    text: () =>
      t('dialogue.whisper_sirius.what_draws_them', {
        low: formatCredits(
          DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD
        ),
        high: formatCredits(
          DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD
        ),
        engine:
          DANGER_CONFIG.ENGINE_CONDITION_MODIFIER.POOR_CONDITION_THRESHOLD,
      }),
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.what_draws_them.watchFor',
        next: 'greeting',
      },
    ],
  },

  mixed_reputation_comment: {
    textKey: 'dialogue.whisper_sirius.mixed_reputation_comment',
    flags: ['whisper_mixed_reputation'],
    choices: [
      {
        textKey: 'dialogue.whisper_sirius.mixed_reputation_comment.options',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.whisper_sirius.mixed_reputation_comment.pickSide',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.whisper_sirius.mixed_reputation_comment.tool',
        next: 'greeting',
        repGain: 3,
      },
    ],
  },

  ...STORAGE.nodes,
};
