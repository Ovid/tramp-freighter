import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { buildDialogueContext } from '@game/game-dialogue.js';
import { YUKI_TANAKA_DIALOGUE } from '@game/data/dialogue/tanaka-dialogue.js';

// Every requirement the quest manager can report must reach Tanaka's
// greeting as its own hint, so a key renamed on one side is caught.
describe('Tanaka greeting names each unmet Stage 5 requirement', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Stage 4 claimed: each case leaves exactly one Stage 5 requirement unmet.
  function greetingWith(unmet) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'tanaka-hint-keys' });
    const quest = game.questManager.getQuestState('tanaka');
    quest.stage = 4;
    Object.assign(quest.data, {
      messageDelivered: 1,
      _rewardsClaimedStage: 4,
    });
    game.state.npcs.tanaka_barnards = {
      rep: ENDGAME_CONFIG.STAGE_5_REP,
      flags: [],
      interactions: 0,
      lastInteraction: null,
    };
    game.state.player.debt = 0;
    game.state.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS;
    game.state.ship.hull = ENDGAME_CONFIG.STAGE_5_HULL;
    game.state.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE;
    unmet(game.state);
    const context = buildDialogueContext(game, 'tanaka_barnards');
    return YUKI_TANAKA_DIALOGUE.greeting.text(
      game.state.npcs.tanaka_barnards.rep,
      context
    );
  }

  it.each([
    [
      'engine',
      (s) => (s.ship.engine = ENDGAME_CONFIG.STAGE_5_ENGINE - 1),
      'Get it tuned up',
    ],
    [
      'hull',
      (s) => (s.ship.hull = ENDGAME_CONFIG.STAGE_5_HULL - 1),
      "Your hull's taken a beating",
    ],
    ['debt', (s) => (s.player.debt = 1), 'Settle that first'],
    [
      'credits',
      (s) => (s.player.credits = ENDGAME_CONFIG.VICTORY_CREDITS - 1),
      `at least ${ENDGAME_CONFIG.VICTORY_CREDITS.toLocaleString('en')} credits`,
    ],
    [
      'rep',
      (s) => (s.npcs.tanaka_barnards.rep = ENDGAME_CONFIG.STAGE_5_REP - 1),
      "don't know you well enough",
    ],
  ])('names the %s requirement', (_key, unmet, phrase) => {
    expect(greetingWith(unmet)).toContain(phrase);
  });
});
