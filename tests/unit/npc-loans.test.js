import { describe, it, expect } from 'vitest';
import { getLoanStatus } from '@game/utils/npc-loans.js';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';

const DEADLINE = NPC_BENEFITS_CONFIG.LOAN_REPAYMENT_DEADLINE;
const loan = { loanAmount: 500, loanDay: 0 };

describe('getLoanStatus', () => {
  it('is due today on the deadline day', () => {
    expect(getLoanStatus(loan, DEADLINE).dueToday).toBe(true);
  });

  it('is not due today inside the reminder window', () => {
    const status = getLoanStatus(loan, DEADLINE - 1);
    expect(status.dueToday).toBe(false);
    expect(status.dueSoon).toBe(true);
  });
});
