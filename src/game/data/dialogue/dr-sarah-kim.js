/**
 * @fileoverview Dr. Sarah Kim Dialogue Tree
 *
 * Station Administrator at Tau Ceti - An efficient administrator who values professionalism
 * and proper procedures. Uses formal speech with technical vocabulary and frequently cites
 * regulations. Provides operational tips and docking-related benefits based on relationship tier.
 *
 * @module dialogue/dr-sarah-kim
 */

import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { formatCredits, pluralizeDays } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';

import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.kim_tau_ceti.request_storage',
  requestFlag: 'kim_storage_discussed',
  storeConfirmKey: 'dialogue.kim_tau_ceti.request_storage.confirm',
  storeDeclineKey: 'dialogue.kim_tau_ceti.request_storage.decline',
  retrieveTextKey: 'dialogue.kim_tau_ceti.retrieve_cargo',
  retrieveFlag: 'kim_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.kim_tau_ceti.retrieve_cargo.decline',
});

/**
 * Dr. Sarah Kim Dialogue Tree - Station Administrator at Tau Ceti
 *
 * Character Profile:
 * - Role: Station Administrator at Tau Ceti
 * - Personality: Efficient, values professionalism and proper procedures
 * - Speech Style: Formal vocabulary, technical terms, frequently cites regulations
 * - Benefits: Operational tips and docking-related services based on relationship tier
 *
 * Dialogue Flow:
 * - greeting → station_operations → (procedures_important | efficiency_matters) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const DR_SARAH_KIM_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      // Validate required parameters
      if (typeof rep !== 'number') {
        throw new Error('Dr. Sarah Kim dialogue: reputation must be a number');
      }

      let baseText;
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.kim_tau_ceti.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.kim_tau_ceti.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.kim_tau_ceti.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.kim_tau_ceti.greeting.warm');
      } else {
        // Neutral, Cold, or Hostile
        baseText = t('dialogue.kim_tau_ceti.greeting.neutral');
      }

      // Add loan status if there's an outstanding loan (when context is available)
      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const { amount, daysRemaining } = loan;
          const params = {
            amount: formatCredits(amount),
            days: pluralizeDays(daysRemaining),
          };
          const reminder = loan.dueToday
            ? t('dialogue.kim_tau_ceti.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.kim_tau_ceti.greeting.loanDueSoon', params)
              : t('dialogue.kim_tau_ceti.greeting.loanActive', params);
          baseText = [baseText, reminder].join('\n\n');
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.greeting.stationOperations',
        next: 'station_operations',
      },
      {
        textKey: 'dialogue.kim_tau_ceti.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.kim_tau_ceti.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.kim_tau_ceti.greeting.repayLoan',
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
        textKey: 'dialogue.kim_tau_ceti.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.kim_tau_ceti.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  station_operations: {
    textKey: 'dialogue.kim_tau_ceti.station_operations',
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.station_operations.proceduresSafety',
        next: 'procedures_important',
        repGain: 3,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.station_operations.efficiencyMatters',
        next: 'efficiency_matters',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.station_operations.regulationsSlow',
        next: 'regulation_defense',
        repGain: -2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.station_operations.understand',
        next: 'greeting',
      },
    ],
  },

  procedures_important: {
    textKey: 'dialogue.kim_tau_ceti.procedures_important',
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.procedures_important.wellRun',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.procedures_important.goodSystems',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  efficiency_matters: {
    textKey: 'dialogue.kim_tau_ceti.efficiency_matters',
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.efficiency_matters.impressive',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.efficiency_matters.keepInMind',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  regulation_defense: {
    textKey: 'dialogue.kim_tau_ceti.regulation_defense',
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.regulation_defense.safetyAspect',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.regulation_defense.fairPoint',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.regulation_defense.excessive',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.kim_tau_ceti.ask_tip',
    flags: ['kim_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.ask_tip.useful',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.kim_tau_ceti.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.kim_tau_ceti.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['kim_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.kim_tau_ceti.request_loan.review',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.kim_tau_ceti.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['kim_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.kim_tau_ceti.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.kim_tau_ceti.repay_loan.later',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
