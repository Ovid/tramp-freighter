import { describe, expect, it } from 'vitest';

import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { showDialogue } from '@game/game-dialogue.js';

import { createTestGame, placeAtNPC } from '../test-utils.js';

const LENDERS = [
  'vasquez_epsilon',
  'kim_tau_ceti',
  'liu_wolf359',
  'rodriguez_procyon',
  'kowalski_alpha_centauri',
  'whisper_sirius',
  'osman_luyten',
];

function meet(npcId, rep) {
  const game = createTestGame();
  placeAtNPC(game, npcId);
  game.setNpcRep(npcId, rep);
  return game;
}
const greetingLeadsTo = (game, npcId) =>
  showDialogue(npcId, 'greeting', game).choices.map(({ next }) => next);

describe.each(LENDERS)('the loan conversation with %s', (npcId) => {
  it('offers a loan from Trusted standing up', () => {
    const { TRUSTED_MIN } = REPUTATION_BOUNDS;
    expect(greetingLeadsTo(meet(npcId, TRUSTED_MIN), npcId)).toContain(
      'request_loan'
    );
    expect(greetingLeadsTo(meet(npcId, TRUSTED_MIN - 1), npcId)).not.toContain(
      'request_loan'
    );
  });

  it('offers repayment, and no second loan, while one is owed', () => {
    const game = meet(npcId, REPUTATION_BOUNDS.TRUSTED_MIN);
    expect(greetingLeadsTo(game, npcId)).not.toContain('repay_loan');
    expect(game.requestLoan(npcId).success).toBe(true);
    const next = greetingLeadsTo(game, npcId);
    expect(next).toContain('repay_loan');
    expect(next).not.toContain('request_loan');
  });

  it('asks once more before lending and before taking payment', () => {
    const game = meet(npcId, REPUTATION_BOUNDS.TRUSTED_MIN);
    const steps = (node) =>
      showDialogue(npcId, node, game).choices.map(({ next, repGain }) => ({
        next,
        repGain,
      }));
    expect(steps('request_loan')).toEqual([
      { next: 'greeting', repGain: 3 },
      { next: 'greeting', repGain: 0 },
    ]);
    expect(steps('repay_loan')).toEqual([
      { next: 'greeting', repGain: 2 },
      { next: 'greeting', repGain: 0 },
    ]);
  });

  it('lends and takes back through the first choice of each step', () => {
    const game = meet(npcId, REPUTATION_BOUNDS.TRUSTED_MIN);
    const before = game.state.player.credits;
    game.startDialogue(npcId, 'request_loan');
    game.selectDialogueChoice(npcId, 0);
    expect(game.state.npcs[npcId].loanAmount).toBeGreaterThan(0);
    expect(game.state.player.credits).toBeGreaterThan(before);
    game.startDialogue(npcId, 'repay_loan');
    game.selectDialogueChoice(npcId, 0);
    expect(game.state.npcs[npcId].loanAmount).toBeNull();
    expect(game.state.player.credits).toBe(before);
  });
});
