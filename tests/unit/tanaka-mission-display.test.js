import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { formatCredits } from '../../src/game/utils/string-utils.js';

// The HUD kept counting past the goal ("4/3 jumps · Ongoing") and never said
// the next step was to go back to Tanaka.
describe('Tanaka quest HUD progress', () => {
  function setTrust(game, rep) {
    game.state.npcs.tanaka_barnards = {
      rep,
      flags: [],
      interactions: 0,
      lastInteraction: null,
    };
  }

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
    setTrust(game, ENDGAME_CONFIG.STAGE_2_REP);
    expect(game.getTanakaMissionDisplay().progress).toBe(
      "Return to Tanaka at Barnard's Star"
    );
  });

  // After the Stage 4 claim the HUD still said "Return to Tanaka", but she
  // only repeated that 150,000 credits were needed.
  describe('when the next stage is blocked', () => {
    function claimedStage4() {
      const game = gameAtStage(4, {
        messageDelivered: 1,
        _rewardsClaimedStage: 4,
      });
      setTrust(game, ENDGAME_CONFIG.STAGE_5_REP);
      game.state.player.debt = 0;
      game.state.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS - 1;
      game.state.ship.hull = ENDGAME_CONFIG.STAGE_5_HULL;
      game.state.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE;
      return game;
    }

    it('names the missing credits', () => {
      expect(claimedStage4().getTanakaMissionDisplay().progress).toBe(
        `Earn ${formatCredits(150000)}`
      );
    });

    it('names the requirement Tanaka would mention first', () => {
      const game = claimedStage4();
      game.state.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE - 1;
      game.state.player.debt = 1;
      expect(game.getTanakaMissionDisplay().progress).toBe(
        'Repair engine to 90%'
      );
    });

    it.each([
      ['hull', (g) => (g.state.ship.hull = 1), 'Repair hull to 80%'],
      ['debt', (g) => (g.state.player.debt = 1), "Pay off Cole's debt"],
    ])('%s', (_name, breakIt, text) => {
      const game = claimedStage4();
      game.state.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS;
      breakIt(game);
      expect(game.getTanakaMissionDisplay().progress).toBe(text);
    });
  });

  // After the Stage 5 claim the quest left the HUD, with nothing pointing
  // the player back to Tanaka for the Pavonis Run.
  it('points to the Pavonis Run after the final preparations are claimed', () => {
    const game = gameAtStage(5, {
      _rewardsClaimedStage: ENDGAME_CONFIG.VICTORY_STAGE - 1,
    });
    expect(game.getTanakaMissionDisplay()).toEqual({
      title: 'Tanaka: Pavonis Run',
      progress: "Talk to Tanaka at Barnard's Star",
      stage: 5,
    });
  });

  it('leaves the HUD once the Pavonis Run is won', () => {
    const game = gameAtStage(5, {
      _rewardsClaimedStage: ENDGAME_CONFIG.VICTORY_STAGE - 1,
    });
    game.state.meta.victory = true;
    expect(game.getTanakaMissionDisplay()).toBeNull();
  });

  it('is built by the quest manager', () => {
    const game = gameAtStage(1, { jumpsCompleted: 2 });
    expect(game.questManager.getTanakaMissionDisplay()).toEqual(
      game.getTanakaMissionDisplay()
    );
  });

  it('stays off the HUD before the quest starts', () => {
    expect(gameAtStage(0, {}).getTanakaMissionDisplay()).toBeNull();
  });

  it('counts samples while the rare materials are gathered', () => {
    expect(
      gameAtStage(2, { exoticMaterials: 1 }).getTanakaMissionDisplay()
    ).toEqual({
      title: 'Tanaka: Rare Materials',
      progress: `1/${ENDGAME_CONFIG.STAGE_2_EXOTIC_NEEDED} samples`,
      stage: 2,
    });
  });

  it('sends the player straight back for a stage with no objectives', () => {
    expect(gameAtStage(3, {}).getTanakaMissionDisplay()).toEqual({
      title: 'Tanaka: The Prototype',
      progress: "Return to Tanaka at Barnard's Star",
      stage: 3,
    });
  });

  it('names the trust Tanaka needs when that blocks the next stage', () => {
    const game = gameAtStage(1, { jumpsCompleted: 3, _rewardsClaimedStage: 1 });
    setTrust(game, 0);
    expect(game.getTanakaMissionDisplay().progress).toBe(
      `Raise Tanaka's trust to ${ENDGAME_CONFIG.STAGE_2_REP}`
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
