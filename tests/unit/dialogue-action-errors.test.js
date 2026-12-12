import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { selectChoice, showDialogue } from '../../src/game/game-dialogue.js';
import { createTestGame, placeAtNPC } from '../test-utils.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';

describe('selectChoice action error handling', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    gsm = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('handles action returning {success: false} gracefully', () => {
    // Find a real NPC and node, then inject a failing action
    const npcId = 'chen_barnards';
    showDialogue(npcId, 'greeting', gsm);

    // Temporarily inject a failing action into the first choice
    const tree = ALL_DIALOGUE_TREES[npcId];
    const node = tree['greeting'];
    const originalAction = node.choices[0].action;
    node.choices[0].action = () => ({
      success: false,
      reason: 'test failure',
    });

    const result = selectChoice(npcId, 0, gsm);

    // A refusal is gameplay, not a fault: the player sees the reason and the
    // console stays quiet outside dev builds
    expect(result.warning).toBe('test failure');
    expect(console.warn).not.toHaveBeenCalled();

    // Restore
    node.choices[0].action = originalAction;
  });

  it('handles action throwing an error gracefully', () => {
    const npcId = 'chen_barnards';
    showDialogue(npcId, 'greeting', gsm);

    const tree = ALL_DIALOGUE_TREES[npcId];
    const node = tree['greeting'];
    const originalAction = node.choices[0].action;
    node.choices[0].action = () => {
      throw new Error('test action error');
    };

    // Should not throw - error is caught internally
    selectChoice(npcId, 0, gsm);

    const errorCalls = console.error.mock.calls;
    const hasErrorLog = errorCalls.some(
      (call) =>
        typeof call[0] === 'string' &&
        call[0].includes('Error executing dialogue action')
    );
    expect(hasErrorLog).toBe(true);

    // Restore
    node.choices[0].action = originalAction;
  });

  it('reports a thrown action as a warning and continues the dialogue', async () => {
    const npcId = 'chen_barnards';
    await gsm.startDialogue(npcId, 'greeting');

    const node = ALL_DIALOGUE_TREES[npcId]['greeting'];
    const originalAction = node.choices[0].action;
    const originalNext = node.choices[0].next;
    node.choices[0].action = () => {
      throw new Error('test action error');
    };
    node.choices[0].next = 'greeting';

    try {
      const result = await gsm.selectDialogueChoice(npcId, 0);

      expect(result.success).toBe(true);
      expect(result.warning).toBe(
        'Something went wrong with that request. It may not have gone through.'
      );
      expect(gsm.getState().dialogue.isActive).toBe(true);
    } finally {
      node.choices[0].action = originalAction;
      node.choices[0].next = originalNext;
    }
  });

  it('reports a failed action reason as a warning', async () => {
    const npcId = 'osman_luyten';
    placeAtNPC(gsm, npcId);
    const npcState = gsm.npcManager.ensureNPCState(npcId);
    npcState.loanAmount = 500;
    npcState.loanDay = gsm.getState().player.daysElapsed;
    gsm.state.player.credits = 100;
    await gsm.startDialogue(npcId, 'repay_loan');

    const result = await gsm.selectDialogueChoice(npcId, 0);

    expect(result.success).toBe(true);
    expect(result.warning).toBe('Insufficient credits');
    expect(npcState.loanAmount).toBe(500);
  });
});
