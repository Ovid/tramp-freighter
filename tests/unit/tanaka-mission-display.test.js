import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// The HUD kept counting past the goal ("4/3 jumps · Ongoing") and never said
// the next step was to go back to Tanaka.
describe('Tanaka quest HUD progress', () => {
  function gameAtStage(stage, data) {
    const game = createRealGame({ seed: 'tanaka-hud' });
    const quest = game.questManager.getQuestState('tanaka');
    quest.stage = stage;
    Object.assign(quest.data, data);
    return game;
  }

  it('points back to Tanaka once the field test jumps are done', () => {
    const game = gameAtStage(1, { jumpsCompleted: 4 });
    expect(game.getTanakaMissionDisplay().progress).toBe(
      "Return to Tanaka at Barnard's Star"
    );
  });

  // Until the next stage is accepted, the stage stays the claimed one; the
  // HUD showed its stale "3/3 jumps" counter.
  it('keeps pointing at Tanaka after the stage reward is claimed', () => {
    const game = gameAtStage(1, { jumpsCompleted: 3, _rewardsClaimedStage: 1 });
    expect(game.getTanakaMissionDisplay().progress).toBe(
      "Return to Tanaka at Barnard's Star"
    );
  });

  it('still counts jumps while the field test is under way', () => {
    const game = gameAtStage(1, { jumpsCompleted: 2 });
    expect(game.getTanakaMissionDisplay().progress).toBe('2/3 jumps');
  });

  it('sends the personal request to Epsilon Eridani, then back', () => {
    const game = gameAtStage(4, {});
    expect(game.getTanakaMissionDisplay().progress).toBe(
      'Deliver to Epsilon Eridani'
    );
    game.questManager.getQuestState('tanaka').data.messageDelivered = true;
    expect(game.getTanakaMissionDisplay().progress).toBe(
      "Return to Tanaka at Barnard's Star"
    );
  });
});
