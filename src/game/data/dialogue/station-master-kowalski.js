/**
 * @fileoverview Station Master Kowalski's dialogue tree. A veteran at Alpha
 * Centauri who has seen everything and respects competence above all: gruff,
 * simple, and direct.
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
  requestTextKey: 'dialogue.kowalski_alpha_centauri.request_storage',
  requestFlag: 'kowalski_storage_discussed',
  storeConfirmKey: 'dialogue.kowalski_alpha_centauri.request_storage.confirm',
  storeDeclineKey: 'dialogue.kowalski_alpha_centauri.request_storage.decline',
  retrieveTextKey: 'dialogue.kowalski_alpha_centauri.retrieve_cargo',
  retrieveFlag: 'kowalski_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.kowalski_alpha_centauri.retrieve_cargo.decline',
});

/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const STATION_MASTER_KOWALSKI_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      let baseText;
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.warm');
      } else {
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.neutral');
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
            ? t(
                'dialogue.kowalski_alpha_centauri.greeting.loanDueToday',
                params
              )
            : loan.dueSoon
              ? t(
                  'dialogue.kowalski_alpha_centauri.greeting.loanDueSoon',
                  params
                )
              : t(
                  'dialogue.kowalski_alpha_centauri.greeting.loanActive',
                  params
                );
          baseText = [baseText, reminder].join('\n\n');
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.stationBusiness',
        next: 'station_business',
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.repayLoan',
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
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.kowalski_alpha_centauri.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  station_business: {
    textKey: 'dialogue.kowalski_alpha_centauri.station_business',
    choices: [
      {
        textKey: 'dialogue.kowalski_alpha_centauri.station_business.competence',
        next: 'competence_matters',
        repGain: 3,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.station_business.standardsSafety',
        next: 'standards_important',
        repGain: 2,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.station_business.bureaucracy',
        next: 'bureaucracy_response',
        repGain: -2,
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.station_business.understand',
        next: 'greeting',
      },
    ],
  },

  competence_matters: {
    textKey: 'dialogue.kowalski_alpha_centauri.competence_matters',
    choices: [
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.competence_matters.professional',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.competence_matters.goodStandards',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  standards_important: {
    textKey: 'dialogue.kowalski_alpha_centauri.standards_important',
    choices: [
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.standards_important.neverThought',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.standards_important.safetyFirst',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  bureaucracy_response: {
    textKey: 'dialogue.kowalski_alpha_centauri.bureaucracy_response',
    choices: [
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.bureaucracy_response.apologize',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.bureaucracy_response.notDismissive',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey:
          'dialogue.kowalski_alpha_centauri.bureaucracy_response.redTape',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.kowalski_alpha_centauri.ask_tip',
    flags: ['kowalski_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.kowalski_alpha_centauri.ask_tip.useful',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.kowalski_alpha_centauri.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['kowalski_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.kowalski_alpha_centauri.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.request_loan.consider',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.kowalski_alpha_centauri.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['kowalski_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.kowalski_alpha_centauri.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.repay_loan.later',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
