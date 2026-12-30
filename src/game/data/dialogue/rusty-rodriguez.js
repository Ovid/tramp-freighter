/**
 * @fileoverview "Rusty" Rodriguez's dialogue tree. A gruff, skilled mechanic at
 * Procyon who loves ships more than people: technical words, and ships spoken
 * of as if they were alive.
 */

import { FAILURE_CONFIG } from '@game/constants/danger.js';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { t } from '@i18n/index.js';

import { buildLoanDialogue } from './loan-dialogue.js';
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

const LOAN = buildLoanDialogue({
  askKey: 'dialogue.rodriguez_procyon.greeting.requestLoan',
  requestTextKey: 'dialogue.rodriguez_procyon.request_loan',
  requestFlag: 'rusty_loan_discussed',
  acceptKey: 'dialogue.rodriguez_procyon.request_loan.accept',
  declineKey: 'dialogue.rodriguez_procyon.request_loan.think',
  repayAskKey: 'dialogue.rodriguez_procyon.greeting.repayLoan',
  repayTextKey: 'dialogue.rodriguez_procyon.repay_loan',
  repayFlag: 'rusty_loan_repaid',
  payKey: 'dialogue.rodriguez_procyon.repay_loan.pay',
  laterKey: 'dialogue.rodriguez_procyon.repay_loan.moreTime',
});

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
        baseText = t('dialogue.rodriguez_procyon.greeting.neutral');
      }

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
          if (rep < REPUTATION_BOUNDS.WARM_MIN) return false;
          return context.canGetTip.available;
        },
      },
      LOAN.requestGreetingChoice,
      STORAGE.storeGreetingChoice,
      LOAN.repayGreetingChoice,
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

  ...LOAN.nodes,
  ...STORAGE.nodes,
};
