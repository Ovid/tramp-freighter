/**
 * @fileoverview Station Master Kowalski Dialogue Tree
 *
 * A veteran station master who has seen everything and respects competence above all.
 * Uses gruff speech with simple vocabulary and no-nonsense direct communication.
 * Provides station operation tips and docking-related benefits based on relationship tier.
 *
 * @module dialogue/station-master-kowalski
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

/**
 * Station Master Kowalski Dialogue Tree - Station Master at Alpha Centauri
 *
 * A veteran station master who has seen everything and respects competence above all.
 * Uses gruff speech with simple vocabulary and no-nonsense direct communication.
 * Provides station operation tips and docking-related benefits based on relationship tier.
 *
 * Personality: Low trust (0.3), low-moderate greed (0.4), high loyalty (0.7), high morality (0.7)
 * Speech: Gruff greeting style, simple vocabulary, no-nonsense direct quirk
 *
 * Dialogue Flow:
 * - greeting → station_business → (competence_matters | standards_important) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 * - greeting → region_talk → greeting
 */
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
        // Neutral, Cold, or Hostile
        baseText = t('dialogue.kowalski_alpha_centauri.greeting.neutral');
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
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.kowalski_alpha_centauri.greeting.repayLoan',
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
