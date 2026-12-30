/**
 * @fileoverview The loan dialogue shared by every NPC that lends. An NPC's own
 * file supplies only its message keys and flag names, and its greeting's
 * reminder of a loan. The standing check lives in canRequestFavor, not here, so
 * it can't drift.
 */

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { t } from '@i18n/index.js';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/**
 * @param {object} lines
 * @param {MessageKey} lines.askKey - Greeting choice that opens request_loan
 * @param {MessageKey} lines.requestTextKey - States the terms as its {amount} and {days} parameters
 * @param {string} lines.requestFlag - Flag set when request_loan is shown
 * @param {MessageKey} lines.acceptKey
 * @param {MessageKey} lines.declineKey
 * @param {MessageKey} lines.repayAskKey - Greeting choice that opens repay_loan
 * @param {MessageKey} lines.repayTextKey - States the sum as its {amount} parameter
 * @param {string} lines.repayFlag - Flag set when repay_loan is shown
 * @param {MessageKey} lines.payKey
 * @param {MessageKey} lines.laterKey
 * @returns {{ requestGreetingChoice: import('@game/game-dialogue.js').DialogueChoice, repayGreetingChoice: import('@game/game-dialogue.js').DialogueChoice, nodes: Record<string, import('@game/game-dialogue.js').DialogueNode> }}
 */
export function buildLoanDialogue({
  askKey,
  requestTextKey,
  requestFlag,
  acceptKey,
  declineKey,
  repayAskKey,
  repayTextKey,
  repayFlag,
  payKey,
  laterKey,
}) {
  return {
    requestGreetingChoice: {
      textKey: askKey,
      next: 'request_loan',
      condition: (_rep, context) => context.canRequestLoan.available,
    },
    repayGreetingChoice: {
      textKey: repayAskKey,
      next: 'repay_loan',
      condition: (_rep, context) => Boolean(context.npcState.loanAmount),
    },
    nodes: {
      request_loan: {
        text: () =>
          t(requestTextKey, {
            amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
            days: NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE,
          }),
        flags: [requestFlag],
        choices: [
          {
            textKey: acceptKey,
            next: 'greeting',
            repGain: 3,
            action: (context) => context.requestLoan(),
          },
          { textKey: declineKey, next: 'greeting' },
        ],
      },
      repay_loan: {
        text: () =>
          t(repayTextKey, {
            amount: NPC_BENEFITS_CONFIG.EMERGENCY_LOAN_AMOUNT,
          }),
        flags: [repayFlag],
        choices: [
          {
            textKey: payKey,
            next: 'greeting',
            repGain: 2,
            action: (context) => context.repayLoan(),
          },
          { textKey: laterKey, next: 'greeting' },
        ],
      },
    },
  };
}
