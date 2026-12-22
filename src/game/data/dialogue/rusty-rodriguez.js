/**
 * @fileoverview "Rusty" Rodriguez Dialogue Tree
 *
 * A gruff but skilled mechanic who loves ships more than people. Uses technical
 * vocabulary with ship personification quirks and provides repair-focused tips.
 * Offers repair service discounts based on relationship tier.
 *
 * @module dialogue/rusty-rodriguez
 */

import { FAILURE_CONFIG } from '@game/constants/danger.js';
import {
  NPC_BENEFITS_CONFIG,
  REPUTATION_BOUNDS,
} from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { t } from '@i18n/index.js';

import { buildStorageDialogue } from './storage-dialogue.js';

const STORAGE = buildStorageDialogue({
  requestTextKey: 'dialogue.rodriguez_procyon.request_storage',
  requestFlag: 'rusty_storage_discussed',
  storeConfirmKey: 'dialogue.rodriguez_procyon.request_storage.confirm',
  storeDeclineKey: 'dialogue.rodriguez_procyon.request_storage.decline',
  retrieveTextKey: 'dialogue.rodriguez_procyon.retrieve_cargo',
  retrieveFlag: 'rusty_cargo_retrieved',
  retrieveDeclineKey: 'dialogue.rodriguez_procyon.retrieve_cargo.decline',
});

/**
 * "Rusty" Rodriguez Dialogue Tree - Mechanic at Procyon
 *
 * A gruff but skilled mechanic who loves ships more than people. Uses technical
 * vocabulary with ship personification quirks and provides repair-focused tips.
 * Offers repair service discounts based on relationship tier.
 *
 * Personality: High trust (0.7), low-moderate greed (0.4), high loyalty (0.8), moderate morality (0.5)
 * Speech: Gruff greeting style, technical vocabulary, ship personification quirk
 *
 * Dialogue Flow:
 * - greeting → ship_talk → (ship_care | maintenance_matters) → greeting
 * - greeting → ask_tip (conditional on canGetTip) → tip_response → greeting
 * - greeting → request_loan (conditional on Trusted tier) → loan_response → greeting
 * - greeting → request_storage → picker → greeting (storage via buildStorageDialogue)
 * - greeting → region_talk → greeting
 */
/** @type {Record<string, import('@game/game-dialogue.js').DialogueNode>} */
export const RUSTY_RODRIGUEZ_DIALOGUE = {
  greeting: {
    text: (rep, context) => {
      let baseText;
      if (rep >= REPUTATION_BOUNDS.FAMILY_MIN) {
        baseText = t('dialogue.rodriguez_procyon.greeting.family');
      } else if (rep >= REPUTATION_BOUNDS.TRUSTED_MIN) {
        baseText = t('dialogue.rodriguez_procyon.greeting.trusted');
      } else if (rep >= REPUTATION_BOUNDS.FRIENDLY_MIN) {
        baseText = t('dialogue.rodriguez_procyon.greeting.friendly');
      } else if (rep >= REPUTATION_BOUNDS.WARM_MIN) {
        baseText = t('dialogue.rodriguez_procyon.greeting.warm');
      } else {
        // Neutral, Cold, or Hostile
        baseText = t('dialogue.rodriguez_procyon.greeting.neutral');
      }

      // Add loan status if there's an outstanding loan (only if context provided)
      if (context && context.npcState) {
        const npcState = context.npcState;
        const loan = getLoanStatus(npcState, context.daysElapsed);
        if (loan) {
          const params = { amount: loan.amount, days: loan.daysRemaining };
          const reminder = loan.dueToday
            ? t('dialogue.rodriguez_procyon.greeting.loanDueToday', params)
            : loan.dueSoon
              ? t('dialogue.rodriguez_procyon.greeting.loanDueSoon', params)
              : t('dialogue.rodriguez_procyon.greeting.loanOwed', params);
          baseText += reminder;
        }
      }

      return baseText;
    },
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.greeting.shipTalk',
        next: 'ship_talk',
      },
      {
        textKey: 'dialogue.rodriguez_procyon.greeting.askTip',
        next: 'ask_tip',
        condition: (rep, context) => {
          // Check both reputation requirement and tip availability
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      {
        textKey: 'dialogue.rodriguez_procyon.greeting.requestLoan',
        next: 'request_loan',
        condition: (rep, context) => {
          // Check both reputation requirement and favor availability
          if (rep < REPUTATION_BOUNDS.TRUSTED_MIN) return false;
          return context.canRequestLoan.available;
        },
      },
      STORAGE.storeGreetingChoice,
      {
        textKey: 'dialogue.rodriguez_procyon.greeting.repayLoan',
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
        textKey: 'dialogue.rodriguez_procyon.greeting.leave',
        next: null,
      },
    ],
  },

  region_talk: {
    textKey: 'dialogue.rodriguez_procyon.region_talk',
    choices: [{ textKey: 'dialogue.region.back', next: 'greeting' }],
  },

  ship_talk: {
    textKey: 'dialogue.rodriguez_procyon.ship_talk',
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.ship_talk.takeCare',
        next: 'ship_care',
        repGain: 3,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.ship_talk.maintenance',
        next: 'maintenance_matters',
        repGain: 2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.ship_talk.justMachine',
        next: 'just_machine',
        repGain: -2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.ship_talk.interesting',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  ship_care: {
    textKey: 'dialogue.rodriguez_procyon.ship_care',
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.ship_care.team',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.ship_care.deserves',
        next: 'greeting',
        repGain: 2,
      },
    ],
  },

  maintenance_matters: {
    textKey: 'dialogue.rodriguez_procyon.maintenance_matters',
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.maintenance_matters.whatToWatch',
        next: 'what_to_watch',
        repGain: 2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.maintenance_matters.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  what_to_watch: {
    text: () =>
      t('dialogue.rodriguez_procyon.what_to_watch', {
        hull: FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD,
        engine: FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD,
        lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD,
      }),
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.what_to_watch.gauges',
        next: 'greeting',
      },
    ],
  },

  just_machine: {
    textKey: 'dialogue.rodriguez_procyon.just_machine',
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.just_machine.maybeRight',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.just_machine.thinkAboutIt',
        next: 'greeting',
        repGain: 1,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.just_machine.stillMachine',
        next: 'greeting',
        repGain: -1,
      },
    ],
  },

  ask_tip: {
    textKey: 'dialogue.rodriguez_procyon.ask_tip',
    flags: ['rusty_tip_requested'],
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.ask_tip.saveTrouble',
        next: 'greeting',
        repGain: 2,
      },
      {
        textKey: 'dialogue.rodriguez_procyon.ask_tip.thanks',
        next: 'greeting',
        repGain: 1,
      },
    ],
  },

  request_loan: {
    text: () =>
      t('dialogue.rodriguez_procyon.request_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
        days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
      }),
    flags: ['rusty_loan_discussed'],
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.request_loan.accept',
        next: 'greeting',
        repGain: 3,
        action: (context) => {
          return context.requestLoan();
        },
      },
      {
        textKey: 'dialogue.rodriguez_procyon.request_loan.think',
        next: 'greeting',
      },
    ],
  },

  repay_loan: {
    text: () =>
      t('dialogue.rodriguez_procyon.repay_loan', {
        amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
      }),
    flags: ['rusty_loan_repaid'],
    choices: [
      {
        textKey: 'dialogue.rodriguez_procyon.repay_loan.pay',
        next: 'greeting',
        repGain: 2,
        action: (context) => {
          return context.repayLoan();
        },
      },
      {
        textKey: 'dialogue.rodriguez_procyon.repay_loan.moreTime',
        next: 'greeting',
      },
    ],
  },

  ...STORAGE.nodes,
};
