/**
 * @fileoverview When an NPC's emergency loan is due, and when it is in
 * default. NPCManager lends and collects.
 */

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';

/**
 * Where an NPC emergency loan stands on a given day. The loan is good through
 * its deadline day and defaults the day after, so daysRemaining 0 is "due
 * today" and only a negative value is a default.
 *
 * @param {Pick<import('@game/state/game-state').NPCState, 'loanAmount'|'loanDay'>|null|undefined} npcState
 * @param {number} currentDay - Current game day
 * @returns {{amount: number, daysRemaining: number, dueToday: boolean,
 *   dueSoon: boolean, defaulted: boolean}|null} null when no loan is out
 */
export function getLoanStatus(npcState, currentDay) {
  if (!npcState?.loanAmount || npcState.loanDay === null) return null;
  const daysRemaining =
    NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE -
    (currentDay - npcState.loanDay);
  return {
    amount: npcState.loanAmount,
    daysRemaining,
    // Includes a negative value so dialogue never prints "-N days left";
    // checkLoanDefaults clears the loan before a player could see one
    dueToday: daysRemaining <= 0,
    dueSoon:
      daysRemaining > 0 &&
      daysRemaining <= NPC_BENEFITS_CONFIG.LOAN_REMINDER_DAYS,
    defaulted: daysRemaining < 0,
  };
}
